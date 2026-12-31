import sys,glob,os,numpy as np
from PIL import Image,ImageDraw
def lee(f):
    b=open(f,'rb').read(); i=b.index(b'\n\n')+2; j=b.index(b'\n',i); h,w=[int(q) for q in b[i:j].split()[1::2]]; d=np.frombuffer(b,np.uint8)[j+1:]; o=np.empty((h,w,4),np.uint8); p=0
    for y in range(h):
        p+=4
        for c in range(4):
            x=0; row=o[y,:,c]
            while x<w:
                n=int(d[p])
                if n>128: row[x:x+n-128]=d[p+1]; x+=n-128; p+=2
                else: row[x:x+n]=d[p+1:p+1+n]; x+=n; p+=n+1
    return o[...,:3].astype(np.float32)*np.ldexp(1.,o[...,3].astype(int)-136)[...,None].astype(np.float32)
if __name__=='__main__':
    os.makedirs('hn',exist_ok=True); from multiprocessing import Pool
    def u(f): n=os.path.basename(f)[:-4]; a=lee(f); np.save(f'hn/{n}.npy',a.astype(np.float16)); return n,float(a.max()),float(np.median(a))
    F=sorted(glob.glob('h/*.hdr'))
    with Pool(2) as p: print(p.map(u,F))
    im=Image.new('RGB',(3*640,-(-len(F)//3)*334))
    for i,f in enumerate(F):
        n=os.path.basename(f)[:-4]; a=np.load(f'hn/{n}.npy').astype(np.float32); a=a/np.percentile(a,85)*.6; a=(a/(1+a))**(1/2.2); im.paste(Image.fromarray((a*255).astype(np.uint8)).resize((640,320)),(i%3*640,i//3*334)); ImageDraw.Draw(im).text((i%3*640+4,i//3*334+321),n)
    im.save('cielos.jpg')
