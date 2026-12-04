"""
Draws the AK face into the running VectorCraft, path by path, so you can watch.
  open -a VectorCraft --args --control 7979      (app must be started like this)
  HEADLESS=1 python3 draw.py                     without the app window (no control login needed)
  python3 draw.py [photo.jpg]                    photo = dimmed template layer, not saved here
Writes face.vectorcraft + face.svg next to this file.
"""
import json, os, subprocess, sys, time
import art

HERE = os.path.dirname(os.path.abspath(__file__))
PAUSE = float(os.environ.get('PAUSE', '0.35'))
p = subprocess.Popen([os.path.expanduser('~/.local/bin/vectorcraft-cli'), 'mcp'] + (['--headless', '--automation-read-root', HERE, '--automation-write-root', HERE] if os.environ.get('HEADLESS') else ['--connect', '127.0.0.1:7979']),
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
n = 0
def rpc(method, params, note=False):
    global n; m = {'jsonrpc': '2.0', 'method': method, 'params': params}
    if not note: n += 1; m['id'] = n
    p.stdin.write(json.dumps(m) + '\n'); p.stdin.flush()
    while not note:
        r = json.loads(p.stdout.readline())
        if r.get('id') == n:
            if 'error' in r: raise SystemExit(r['error'])
            return r['result']
def tool(_tool, **a):
    r = rpc('tools/call', {'name': _tool, 'arguments': a}); t = r['content'][0].get('text', '')
    if r.get('isError'): raise SystemExit(f'{_tool} {str(a)[:200]}: {t}')
    try: return json.loads(t)
    except ValueError: return t
def cmd(_id, **a): return tool('run_command', command=_id, params=a)

rpc('initialize', {'protocolVersion': '2024-11-05', 'capabilities': {}, 'clientInfo': {'name': 'ak-face', 'version': '1'}})
rpc('notifications/initialized', {}, True)

cmd('file.new', name='ak-face', width=art.W, height=art.H, units='Points')
if not os.environ.get('HEADLESS'): tool('invoke_menu', command='view.fitArtboard')
if len(sys.argv) > 1:
    cmd('file.place', path=os.path.abspath(sys.argv[1]), template=True, rect=[-art.OX * art.K, -art.OY * art.K, 778 * art.K, 1036 * art.K])
    time.sleep(PAUSE * 4)

def layer(name, **o): return cmd('layer.new', name=name, top=True, **o)['id']
def draw(name, d, fill, stroke=None, weight=0):
    a = dict(d=d, name=name, fill=fill or 'none', stroke=stroke or 'none')
    if stroke: a.update(strokeWidth=weight, join='miter')
    r = tool('draw_path', **a)
    cmd('select.none'); time.sleep(PAUSE); return r['id']

cur = None
for lay, name, d, fill, stroke, w in art.still():
    if lay != cur: layer(lay); cur = lay
    draw(name, d, fill, stroke, w)

def mood(name):
    l = layer(name)
    for nm, d, fill in art.moving(name):
        draw(nm, d, fill)
        if nm.startswith('eye'):
            s = nm[-1]; x, y = art.T(art.IRIS[s]); R = art.IRIS_R * art.K
            tool('draw_shape', shape='ellipse', x=x - R, y=y - R, width=2 * R, height=2 * R, fill=art.INK, stroke='none', name='iris' + s)
            tool('draw_shape', shape='rectangle', x=x + 3, y=y - 13, width=9, height=9, fill=art.PAPER, stroke='none', name='glint' + s)
    return l

layer('nose')
for nm, d, fill in art.NOSES: draw(nm, d, fill)
L = {'neutral': mood('neutral')}
time.sleep(PAUSE * 3)
for m in ('happy', 'sad', 'focus', 'doubt'):
    for other in L.values(): cmd('layer.setProps', ids=[other], visible=False)
    L[m] = mood(m); time.sleep(PAUSE * 4)
cmd('layer.setProps', ids=[L['doubt']], visible=False)
l = layer('closed')
for nm, d, fill in art.closed(): draw(nm, d, fill)
cmd('layer.setProps', ids=[l], visible=False); L['closed'] = l
# the photo was only a tracing aid: it does not go into the saved file
for l in tool('doc_inspect', depth=0)['layers']:
    if l.get('template') or l['name'] in ('Layer 1',) or l['name'].startswith('Template'): cmd('layer.delete', ids=[l['id']])
# one look at every mood, then rest on neutral
for m in ('sad', 'neutral', 'happy', 'focus', 'doubt', 'neutral'):
    for k, v in L.items(): cmd('layer.setProps', ids=[v], visible=k == m)
    time.sleep(PAUSE * 3)
cmd('select.none')
# hidden layers are left out of an export: show everything for it
for v in L.values(): cmd('layer.setProps', ids=[v], visible=True)
print(tool('export', path=HERE + '/face.svg', format='svg'))
for k, v in L.items(): cmd('layer.setProps', ids=[v], visible=k == 'neutral')
tool('save_file', path=HERE + '/face.vectorcraft')
p.stdin.close()
