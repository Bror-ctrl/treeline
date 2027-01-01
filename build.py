"""Puts the libraries and src/ together into one index.html. Usage: python3 build.py three.min.js peerjs.min.js"""
import sys,pathlib
here=pathlib.Path(__file__).parent;src=here/'src'
js=[pathlib.Path(p).read_text() for p in sys.argv[1:3]]+[(src/f).read_text() for f in('world.js','models.js','net.js','game.js')]
tags=''.join('<script>\n'+j.replace('</script','<\\/script').replace('//# sourceMappingURL','// map')+'\n</script>\n' for j in js)
(here/'index.html').write_text((src/'page.html').read_text().replace('<!--SCRIPTS-->',tags))
