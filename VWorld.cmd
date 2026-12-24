@echo off
setlocal
title Mini Iksan - VWorld
pushd "%~dp0"
python -I -X utf8 "%~dp0tools\vworld_probe.py" --window
if errorlevel 1 (
    echo Unable to open the window. Check Python 3.11+ and Tk.
    pause
)
popd
endlocal
