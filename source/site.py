import re,hashlib,base64,json
s=open('nirvain.html').read()
s=re.sub(r'<script type="application/json" id="claude-artifacts-manifest">.*?</script>\n?','',s,flags=re.S)
s=s.replace("Claude is not connected in this view. Open the page in Claude, signed in.","The AI helper works inside Claude or in the Nirvain Mac app. Everything else on this page works here.")
s=s.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta name="referrer" content="strict-origin-when-cross-origin">',1)
open('../site/index.html','w').write(s)
hs=["'sha256-"+base64.b64encode(hashlib.sha256(m.encode()).digest()).decode()+"'" for m in re.findall(r'<script>(.*?)</script>',s,flags=re.S)]
csp="; ".join(["default-src 'none'","script-src "+" ".join(hs),"style-src 'unsafe-inline' https://fonts.googleapis.com","font-src https://fonts.gstatic.com","img-src 'self' data: blob: https:","media-src data: blob:","connect-src 'self' https://lrclib.net","frame-src 'self' blob: about:","worker-src blob:","manifest-src 'self'","base-uri 'none'","form-action 'none'","frame-ancestors 'none'","object-src 'none'","upgrade-insecure-requests"])
H=[["Content-Security-Policy",csp],["Strict-Transport-Security","max-age=63072000; includeSubDomains; preload"],["X-Content-Type-Options","nosniff"],["X-Frame-Options","DENY"],["Referrer-Policy","strict-origin-when-cross-origin"],["Permissions-Policy","camera=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), microphone=(self), fullscreen=(self)"],["Cross-Origin-Opener-Policy","same-origin"],["Cross-Origin-Resource-Policy","same-origin"],["X-DNS-Prefetch-Control","off"]]
json.dump({"$schema":"https://openapi.vercel.sh/vercel.json","cleanUrls":True,"trailingSlash":False,"headers":[{"source":"/(.*)","headers":[{"key":k,"value":v} for k,v in H]}]},open('../site/vercel.json','w'),indent=2)
open('../site/robots.txt','w').write("User-agent: *\nAllow: /\n")
print(len(hs),'scripts hashed')
