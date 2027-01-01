import sys
from PIL import Image
f=sys.argv[2:]; W=2; I=[Image.open(x).convert('RGB') for x in f]; w,h=I[0].size; o=Image.new('RGB',(W*w,-(-len(I)//W)*h))
for i,x in enumerate(I): o.paste(x,(i%W*w,i//W*h))
o.save(sys.argv[1])
