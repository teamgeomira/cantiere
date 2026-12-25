import numpy as np, sys
n=sys.argv[1]; D=[np.load(f'/home/claude/fon/x_{n}_{k}.npz',allow_pickle=True) for k in (0,1)]
np.savez(f'/home/claude/fon/x_{n}.npz',X=np.concatenate([d['X'] for d in D]),Y=np.concatenate([d['Y'] for d in D]),I=np.concatenate([d['I'] for d in D]))
