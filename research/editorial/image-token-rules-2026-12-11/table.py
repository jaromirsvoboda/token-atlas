from img_tokens import *
sizes=[("phone 4032x3024",4032,3024),("4K 3840x2160",3840,2160),("1080p 1920x1080",1920,1080),("retina 2880x1800",2880,1800),("laptop 1440x900",1440,900),("A4@150 1240x1754",1240,1754),("1024x1024",1024,1024),("512x512",512,512)]
# (label, fn, $/M)
def o(maxd,b,m=1.2): return lambda w,h: oai(w,h,maxd,b,m)[0]
cols=[("Claude hi-res",lambda w,h:claude(w,h,'hi')[0]),("Claude std",lambda w,h:claude(w,h,'std')[0]),
("astra high",o(65535,2500)),("astra original",o(65535,None)),("astra low",o(512,None)),
("5.6/5.5 high",o(2048,2500)),("5.5 original",o(6000,10000)),("5.6 original",o(65535,None)),("5.5/5.6 low",o(512,None)),
("5.4 auto=high",o(2048,2500)),("5.4 low",o(2048,6144)),("Gemini default",lambda w,h:1120),("Gemini low",lambda w,h:280),("Gemini ultra",lambda w,h:2240)]
print("%-18s"%"",*["%s"%n for n,_ in cols],sep=" | ")
for n,w,h in sizes: print("%-18s"%n,*[str(f(w,h)) for _,f in cols],sep=" | ")
print("\nCost per 1000 images, USD")
prices=[("Fable 5.2 hi",8,'c'),("Opus 5.5",4,'c'),("Sonnet 5.5",2,'c'),("Haiku 5.5",0.1,'c'),("GPT-6.2 Astra (high)",8,'ah'),("GPT-6.2 Astra (original/auto)",8,'ao'),("GPT-5.5 high",5,'h'),("GPT-5.4 mini auto",0.75,'h'),("Gemini 4 Carbon default",4,'g'),("Gemini 3.5 Flash-Lite default",0.3,'g')]
fm={'c':cols[0][1],'ah':cols[2][1],'ao':cols[3][1],'h':cols[5][1],'g':cols[11][1]}
print("%-30s"%"",*[n for n,_,_ in sizes],sep=" | ")
for n,p,k in prices: print("%-30s"%n,*["%.2f"%(fm[k](w,h)*p/1000) for _,w,h in sizes],sep=" | ")
print("\nClaude downscaled sizes:");
for n,w,h in sizes: print(n,claude(w,h,'hi')[1],claude(w,h,'std')[1])
print("gpt-4o tile 4032x3024",tile(4032,3024),"1024",tile(1024,1024))
