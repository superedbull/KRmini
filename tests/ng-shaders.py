"""Compile and link the shader capture from tests/ng-render.cjs on Mesa EGL.

Usage: python tests/ng-shaders.py /tmp/shaders.json
Requires a system EGL and GLES 3 installation. No browser or GPU timing.
"""
import ctypes as C
import json
import sys

egl = C.CDLL("libEGL.so.1")
gl = C.CDLL("libGLESv2.so.2")
P, I, U, S = C.c_void_p, C.c_int, C.c_uint, C.c_char_p
IP = C.POINTER(I)


def bind(lib, name, result, *args):
    func = getattr(lib, name)
    func.restype, func.argtypes = result, args
    return func


display = bind(egl, "eglGetPlatformDisplay", P, U, P, P)(0x31DD, None, None)
assert display and bind(egl, "eglInitialize", U, P, IP, IP)(display, None, None)
assert bind(egl, "eglBindAPI", U, U)(0x30A0)
ctx = bind(egl, "eglCreateContext", P, P, P, P, IP)(
    display, None, None, (I * 3)(0x3098, 3, 0x3038))
assert ctx and bind(egl, "eglMakeCurrent", U, P, P, P, P)(display, None, None, ctx)
string = bind(gl, "glGetString", S, U)
print(string(0x1F01).decode(), string(0x1F02).decode())


def check(kind, h, flag):
    ok = I()
    bind(gl, "glGet" + kind + "iv", None, U, U, IP)(h, flag, C.byref(ok))
    if not ok.value:
        log = C.create_string_buffer(16384)
        bind(gl, "glGet" + kind + "InfoLog", None, U, I, IP, P)(h, len(log), None, log)
        raise RuntimeError(log.value.decode())


with open(sys.argv[1], encoding='utf-8') as source:
    data = json.load(source)
objects = []
for layer in data["layers"]:
    kind = {"VERTEX_SHADER": 0x8B31, "FRAGMENT_SHADER": 0x8B30}[layer["type"]]
    obj = bind(gl, "glCreateShader", U, U)(kind)
    raw = S(layer["source"].encode())
    bind(gl, "glShaderSource", None, U, I, C.POINTER(S), IP)(obj, 1, C.byref(raw), None)
    bind(gl, "glCompileShader", None, U)(obj)
    check("Shader", obj, 0x8B81)
    objects.append(obj)
blocks = 0
for pair in data["programs"]:
    prog = bind(gl, "glCreateProgram", U)()
    for index in pair["shaders"]:
        bind(gl, "glAttachShader", None, U, U)(prog, objects[index])
    bind(gl, "glLinkProgram", None, U)(prog)
    check("Program", prog, 0x8B82)
    index = bind(gl, "glGetUniformBlockIndex", U, U, S)(prog, b'FrameGlobals')
    if index != 0xffffffff:
        size = I()
        bind(gl, "glGetActiveUniformBlockiv", None, U, U, U, IP)(
            prog, index, 0x8A40, C.byref(size))
        assert size.value == 256
        blocks += 1
    bind(gl, "glDeleteProgram", None, U)(prog)
assert bind(gl, "glGetError", U)() == 0
assert len(objects) >= 17 and len(data['programs']) == 12 and blocks == 10
print(len(objects), "shaders,", len(data['programs']), "programs,", blocks, "FrameGlobals blocks of 256 bytes")
bind(egl, "eglTerminate", U, P)(display)
