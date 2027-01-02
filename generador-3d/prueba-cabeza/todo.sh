cd .; export NODE_PATH=$(npm root -g); timeout 80 ../v/bin/python pelo.py && ../v/bin/python -c "import numpy as np,json; json.dump(np.load('R.npy').ravel().tolist(),open('R.json','w'))" && timeout 60 node mira.js m$1 "foto:0,0,1;final:.7,0,1;final:1.5708,0,1;final:2.6,0.1,1" && ../v/bin/python -c "
from PIL import Image
im=[Image.open('foto-cara.png').convert('RGB')]+[Image.open('m$1-%d.png'%i).convert('RGB') for i in range(4)]
h=900; im=[i.resize((i.width*h//i.height,h)) for i in im]; o=Image.new('RGB',(sum(i.width for i in im),h)); x=0
for i in im: o.paste(i,(x,0)); x+=i.width
o.save('m$1.png'); print(o.size)"
