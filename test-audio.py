"""Offline playback resource audit. Needs numpy and soundfile with Opus."""
from pathlib import Path
from hashlib import sha256
import json,numpy as np, soundfile as sf
base=Path('assets')
words=json.loads((base/'words.json').read_text(encoding='utf8'))
for voice in ['f','m','d']:
    folder=base/'voice'/voice
    paths=[folder/(w['id']+'.ogg') for w in words]
    assert len(paths)==len(set(paths))==len(list(folder.glob('*.ogg')))==537
    times=[];vol=[]; hashes={}
    for w,path in zip(words,paths):
        audio,rate=sf.read(path,dtype='float32')
        assert audio.ndim==1 and np.isfinite(audio).all(),path
        assert len(audio)/rate>0.38 and len(audio)/rate<10,path
        level=np.sqrt(np.mean(audio**2))
        assert .01<level<.3,path
        times.append(len(audio)/rate)
        vol.append(float(level))
        h=sha256(path.read_bytes()).hexdigest()
        if h in hashes:print('REPEATED waveform',voice,w['en'],hashes[h])
        hashes[h]=w['en']
    print('PASS',voice,len(paths),'duration',round(sum(times),2),'min/max',round(min(times),2),round(max(times),2),'RMS',round(min(vol),3),round(max(vol),3))
questions=json.loads((base/'exam.js').read_text(encoding='utf8').strip()[len('const exam='):-1])
folder=base/'voice/q'
assert len(list(folder.glob('*.ogg')))==2*len(questions)
duration=0
for i in range(2*len(questions)):
    path=folder/('%016x.ogg'%(i+1))
    audio,rate=sf.read(path,dtype='float32')
    assert np.isfinite(audio).all() and .01<np.sqrt(np.mean(audio**2))<.3,path
    assert 1<len(audio)/rate<50,path
    duration+=len(audio)/rate
print('PASS prompts and answers',len(questions)*2,'duration',round(duration,2))
