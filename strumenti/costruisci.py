"""Genera la pagina web con password partendo dalla pagina del registro. Non tocca dati né password.
Uso: python3 costruisci.py registro.html cartella-di-uscita"""
import sys,re,hashlib,base64,pathlib
qui=pathlib.Path(__file__).parent
s=pathlib.Path(sys.argv[1]).read_text(); out=pathlib.Path(sys.argv[2])
def uno(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
s=re.sub(r'<!--web-no-->.*?<!--/web-no-->','',s,flags=re.S); s=re.sub(r'/\*web-no\*/.*?/\*/web-no\*/','',s,flags=re.S)
uno('<title>Registro siti</title>','<title>Area riservata</title>\n<meta name="robots" content="noindex,nofollow,noarchive">\n<meta name="referrer" content="no-referrer">')
uno('</style>',(qui/'blocco.css').read_text()+'</style>')
uno('<body>','<body>\n'+(qui/'blocco.html').read_text()+'<div id="app" hidden>')
uno('    <section class="sends"','    <p class="copy">Copia di sola lettura del <span id="copiad"></span>. Per modificare apri il <a href="https://claude.ai/artifact/GgwNqX269Aqoza45sM6Sup" target="_blank" rel="noopener noreferrer">registro su claude.ai</a>.</p>\n    <section class="sends"')
uno('<svg hidden xmlns','</div>\n<svg hidden xmlns')
uno('const pic=(r,big)=>r.miniatura?','const pic=(r,big)=>T(r.miniatura)?')
uno('${r.miniatura?`<img class="shot"','${T(r.miniatura)?`<img class="shot"')
assert s.count('thumb/${esc(encodeURIComponent(r.miniatura))}')==2; s=s.replace('thumb/${esc(encodeURIComponent(r.miniatura))}','${T(r.miniatura)}')
uno('hot?.ready?hot.ready(boot):boot(hot?.data);','window.__boot=()=>boot();')
i=s.rindex('<script>'); s=s[:i+8]+'\n'+(qui/'blocco.js').read_text()+s[i+8:]
js=s[s.rindex('<script>')+8:s.rindex('</script>')]
h=base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
uno('<meta charset="utf-8">',f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-{h}\'; style-src \'unsafe-inline\' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src blob:; connect-src \'self\'; base-uri \'none\'; form-action \'none\'">')
out.mkdir(parents=True,exist_ok=True); (out/'index.html').write_text(s)
