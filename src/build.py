import base64
r=lambda f:open(f).read()
h=r('page.html')
for f in('jazz.js','music.js','engrave.js','audio.js','app.js'):
    if f=='app.js':h+='<script>\n/* Instrument samples: one MP3, cut up by the map below (note, start, length) */\nconst SMAP='+r('map.json')+';\nconst SAMPLES="'+base64.b64encode(open('s.mp3','rb').read()).decode()+'";\n</script>\n'
    h+='<script>\n'+r(f)+'</script>\n'
open('../index.html','w').write(h+'</body></html>\n')
