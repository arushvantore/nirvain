import re
h=open('nv_head.html').read();j=open('nv.js').read();r=open('reuse.js').read()
r=re.sub(r"const RULES=\(\)=>.*\n","",r); j=j.replace("(d.x+' '+text)","(ear_t+' '+text)")
open('nirvain.html','w').write(h+j.replace('//REUSE',r))
s=open('nirvain.html').read()
csp="<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: blob:; frame-src 'self' about:; connect-src 'none'; base-uri 'none'; form-action 'none'\">"
s=re.sub(r'<script type="application/json" id="claude-artifacts-manifest">.*?</script>\n','',s).replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+csp)
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
open('app/index.html','w').write(s)
