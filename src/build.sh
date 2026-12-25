set -e
cd "$(dirname "$0")"
python3 gen_dark.py >/dev/null
cat in.css dark.css > in-all.css
npx tailwindcss -c tailwind.config.js -i in-all.css -o out.css --minify 2>/dev/null
npx esbuild main.jsx --bundle --minify --charset=ascii --jsx=automatic --define:process.env.NODE_ENV=\"production\" --outfile=out.js --log-level=warning
python3 - <<'PY'
import os, json
css=open('out.css').read(); js=open('out.js').read().replace('</script','<\\/script')
dflt=''
if os.environ.get('CLARIMAIL_URL') and os.environ.get('CLARIMAIL_KEY'):
    dflt='<script>window.__CLARIMAIL_DEFAULT__='+json.dumps({'url':os.environ['CLARIMAIL_URL'],'key':os.environ['CLARIMAIL_KEY'],'service':os.environ.get('CLARIMAIL_SERVICE','')})+'</script>'
open('../index.html','w').write(f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Clarimail</title>{dflt}
<script>try{{var t=localStorage.getItem("clarimail-theme")||"auto";if(t==="dark"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}}catch(e){{}}</script>
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Clarimail">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://nzoizdpxquwfvowpptxj.supabase.co" crossorigin>
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#18181b" media="(prefers-color-scheme: dark)">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<style>{css}</style></head><body><div id="root"></div><script>{js}</script></body></html>''')
PY
ls -la ../index.html
