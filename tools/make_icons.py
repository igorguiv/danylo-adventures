import zlib,struct
C={'H':(107,74,43),'h':(138,106,69),'S':(240,200,168),'P':(236,170,150),'W':(255,255,255),'B':(95,130,160),'M':(201,122,106)}
ART=["HHHHHHHH","HhHHHhHH","HHSSSSHH","SSSSSSSS","SWBSSBWS","SPSSSSPS","SSSMMSSS","SSSSSSSS"]
def png(p,w,h,rows):
    raw=b''.join(b'\0'+r for r in rows)
    ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+ch(b'IDAT',zlib.compress(raw,6))+ch(b'IEND',b''))
def build(p,size,cell,bg):
    off=(size-8*cell)//2;segs={};rows=[]
    for y in range(size):
        r=bg(y,size);j=y-off
        if cell and 0<=j<8*cell:
            k=j//cell
            if k not in segs:segs[k]=b''.join((bytes(C[c])+b'\xff')*cell for c in ART[k])
            r=r[:off*4]+segs[k]+r[(off+8*cell)*4:]
        rows.append(r)
    png(p,size,size,rows)
def grass(y,s):
    t=64;a=bytes((79,154,50,255));b=bytes((90,168,58,255))
    if (y//t)%2:a,b=b,a
    return ((a*t+b*t)*(s//(2*t)+1))[:s*4]
build('assets/icon-only.png',1024,96,grass)
build('assets/icon-background.png',1024,0,grass)
build('assets/icon-foreground.png',1024,72,lambda y,s:b'\0'*s*4)
build('assets/splash.png',2732,120,lambda y,s:bytes((22,34,16,255))*s)
build('assets/splash-dark.png',2732,120,lambda y,s:bytes((22,34,16,255))*s)
