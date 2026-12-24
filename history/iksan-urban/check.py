import json,matplotlib
matplotlib.use("Agg")
from matplotlib import pyplot as plt
from matplotlib.collections import LineCollection, PolyCollection
import numpy as np
from pathlib import Path
D=Path('../work')
g=json.loads((D/'district.json').read_text('utf8'))
s=json.loads((D/'stores.json').read_text('utf8'))
fig,ax=plt.subplots(figsize=(13,11),dpi=100)
ax.set_aspect('equal')
w,h=g['w'],g['h'];ax.set_xlim(-w,w);ax.set_ylim(h,-h)
ax.add_collection(LineCollection([np.reshape(r[2],(-1,2)) for r in g['roads']],colors='#b5c7a0',linewidths=.65))
ax.add_collection(PolyCollection([np.reshape(r[8],(-1,2)) for r in g['buildings']],facecolors='#35435b',linewidths=0))
ax.scatter([(r[9]-g['lon'])*g['dx'] for r in s],[(g['lat']-r[10])*g['dy'] for r in s],s=3,c=['#07eecc' if k>=0 else '#ef634d' for k in g['links']],alpha=.6)
plt.tight_layout();plt.savefig(D/'coverage.png')
