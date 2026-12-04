"""Rebuild the same standalone index.html from the editable JS sources."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=root/'index.html'
html=p.read_text()
style_start=html.index('<style>')+len('<style>')
style_end=html.index('</style>',style_start)
html=html[:style_start]+'\n'+(root/'css/style.css').read_text()+html[style_end:]
start=html.index('<script>')
end=html.rindex('</script>')+len('</script>')
files=['../vendor/globe.gl.min.js','airport-timezones.js','airport-coordinates.js','fiber-quantity.js','flight-data.js','country-boundaries.js','land-data.js','admin-boundaries.js','globe-view.js','great-circle.js','map-policy.js','fiber-arc.js','horizon-framing.js','globe-background.js','light-field.js','record.js']
p.write_text(html[:start]+''.join('<script>\n'+(root/'js'/f).read_text()+'\n</script>' for f in files)+html[end:])
