"""Rebuild from a trusted copy of the original map renderer and the processed inputs."""
import argparse, os, shutil, subprocess, sys, tempfile
from pathlib import Path

parser=argparse.ArgumentParser()
parser.add_argument('city',choices=('iksan','sokcho'))
parser.add_argument('map',type=Path,help='Path to the trusted map JS in the matching project version')
parser.add_argument('output',type=Path,help='New output directory')
args=parser.parse_args()
if not args.map.is_file():parser.error('Map JS file is missing')
if args.output.exists():parser.error('Use a new, empty output path')
sources=Path(__file__).resolve().parent/args.city
def run(*argv):
 subprocess.run(argv,cwd=tmp,env={**os.environ,'OPENBLAS_NUM_THREADS':'1','PYTHONUTF8':'1'},check=True)
with tempfile.TemporaryDirectory() as tmp:
 work=Path(tmp)
 for p in sources.iterdir():
  if p.suffix in ['.py','.cjs','.gz','.json']:shutil.copyfile(p,work/p.name)
 run('node','probe.cjs',args.map.resolve())
 if args.city=='iksan':run(sys.executable,'-B','read.py')
 run(sys.executable,'-B','match.py')
 run(sys.executable,'-B','audit.py')
 args.output.mkdir(parents=True)
 for name in ['catalog.json','routes25.json','stops25.json','bus25.csv','gaps25.csv']:
  p=work/name
  if p.suffix=='.csv' and p.read_bytes()!=(sources/name).read_bytes():
   print('The result differs from the reviewed map in',name)
  shutil.copyfile(p,args.output/name)
