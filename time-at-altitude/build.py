from pathlib import Path
import json,re,html,base64
from datetime import datetime
root=Path(__file__).resolve().parent
data=json.loads((root/'data/flights.json').read_text())
def dt(s): return datetime.fromisoformat(s)
rows=[]
for f in data['flights']:
    start=dt(f['legs'][0][2]); end=dt(f['legs'][-1][3]); bits=[]
    for i,l in enumerate(f['legs']):
        x=(dt(l[2])-start).total_seconds()/86400*100
        w=(dt(l[3])-dt(l[2])).total_seconds()/86400*100
        bits.append(f'<span class="track" style="left:{x}%;width:{w}%"></span>')
        bits.append(f'<span class="airport {"stop" if i else ""}" style="left:{x}%">{l[0]}</span>')
        if i:
            a=(dt(f['legs'][i-1][3])-start).total_seconds()/86400*100
            bits.append(f'<span class="track ground" style="left:{a}%;width:{x-a}%"></span>')
    endx=(end-start).total_seconds()/86400*100
    bits.append(f'<span class="airport end" style="left:{endx}%">{f["route"][-1]}</span>')
    rows.append(f'<button class="flight-row" onclick="location.hash=\'{f["id"]}\'" aria-label="{html.escape(" to ".join(f["route"]))}">{"".join(bits)}</button>')
s=(root/'template.html').read_text()
s=s.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(root/'style.css').read_text()+'\n</style>')
s=s.replace('<div id="flight-list"></div>','<div id="flight-list">'+''.join(rows)+'</div>')
s=s.replace('<script src="data/flights.js"></script><script src="app.js"></script>','<script>\n'+(root/'data/flights.js').read_text()+'\n</script><script>\n'+(root/'app.js').read_text().replace('/* SKY_IMPLEMENTATION */', (root/'sky.js').read_text())+'\n</script>')
s=s.replace('<script type="module" src="glass-renderer.js"></script>', '<script type="module">\n'+(root/'glass-renderer.js').read_text()+'\n</script>')
for logo in (root/'assets').glob('*.png'):
    encoded=base64.b64encode(logo.read_bytes()).decode()
    s=s.replace(f'assets/{logo.name}',f'data:image/png;base64,{encoded}')
(root/'index.html').write_text(s)
(root.parent/'TIME-AT-ALTITUDE.html').write_text(s)
assert '<script src=' not in s and 'href="style.css"' not in s
assert s.count('class="flight-row"')==13
print('Standalone HTML built, with embedded CSS, data, JS and 13 pre-rendered flight rows.')
