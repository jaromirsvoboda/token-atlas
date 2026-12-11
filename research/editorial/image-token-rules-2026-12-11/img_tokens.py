import math
c=math.ceil
def ctok(w,h): return c(w/28)*c(h/28)
def csize(w,h,me,mt):
    def fits(a,b): return c(a/28)*28<=me and c(b/28)*28<=me and ctok(a,b)<=mt
    if fits(w,h): return (w,h)
    if h>w:
        rh,rw=csize(h,w,me,mt); return (rw,rh)
    ar=w/h; lo,hi=1,w
    while lo+1<hi:
        m=(lo+hi)//2
        if fits(m,max(round(m/ar),1)): lo=m
        else: hi=m
    return (lo,max(round(lo/ar),1))
def claude(w,h,tier):
    me,mt=(2576,4784) if tier=='hi' else (1568,1568)
    s=csize(w,h,me,mt); return ctok(*s),s
def oai(w,h,maxdim,budget,mult=1.2):
    # A: fit within maxdim (no upscale)
    sc=min(1,maxdim/max(w,h)); W,H=w*sc,h*sc
    if sc<1: W,H=math.floor(W),math.floor(H)
    patches=c(W/32)*c(H/32)
    if budget and patches>budget:
        sf=math.sqrt(32**2*budget/(W*H))
        adj=sf*min(math.floor(W*sf/32)/(W*sf/32),math.floor(H*sf/32)/(H*sf/32))
        W,H=math.floor(W*adj),math.floor(H*adj); patches=c(W/32)*c(H/32)
    if patches>30000: return None,(W,H),patches
    return c(patches*mult-1e-9),(W,H),patches
def tile(w,h,base=85,t=170):
    s=min(1,2048/max(w,h)); W,H=w*s,h*s
    if min(W,H)>768: k=768/min(W,H); W,H=W*k,H*k
    return base+t*c(W/512)*c(H/512) if False else base+t*(c(int(W)/512)*c(int(H)/512))
# validation
if __name__=='__main__':
    for (w,h,tr,exp) in [(1920,1080,'std',1560),(1920,1080,'hi',2691),(3840,2160,'std',1560),(3840,2160,'hi',4784),(200,200,'std',64),(1000,1000,'std',1296),(1092,1092,'std',1521),(2000,1500,'std',1564),(2000,1500,'hi',3888),(1000,1000,'hi',1296)]:
        t,s=claude(w,h,tr); print('claude',w,h,tr,t,s,'exp',exp,'PASS' if t==exp else 'FAIL')
    print('A4 130dpi',csize(1075,1520,1568,1568),'exp (924,1307)')
    print('1920x1080 std size',claude(1920,1080,'std')[1],'exp 1456x819; 3840x2160 hi',claude(3840,2160,'hi')[1],'exp 2576x1449; 2000x1500 std',claude(2000,1500,'std')[1],'exp 1269x952')
    for (w,h,exp) in [(1024,1024,1229),(2048,2048,3000),(4096,512,2458)]:
        t,s,p=oai(w,h,65535,2500); print('astra high',w,h,t,s,p,'exp',exp,'PASS' if t==exp else 'FAIL')
    print('gpt-4o tile 1024x1024',tile(1024,1024),'exp 765')
