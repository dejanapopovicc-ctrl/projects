#!/usr/bin/env python3
"""Process gate: proves the whole process was followed for one site folder.
usage: python3 gate-process.py <folder>   (exit 1 on any problem)"""
import sys,re,os,json,html
d=sys.argv[1].rstrip('/')
bad=[]
def rd(p):
    try:return open(p,encoding='utf-8').read()
    except Exception:return ''
page=rd(f'{d}/index.html');css=rd(f'{d}/style.css');js=rd(f'{d}/app.js')
brief=rd(f'_briefs/{d}.md')
if not page:bad.append('no index.html')
# ---- 1. brief with every part of the process, each with real content
if not brief:bad.append(f'no brief _briefs/{d}.md')
secs={}
cur=None
for line in brief.split('\n'):
    if line.startswith('## '):cur=line[3:].strip().lower();secs[cur]=''
    elif cur is not None:secs[cur]+=line+'\n'
def sec(key):
    for k,v in secs.items():
        if k.startswith(key):return v
    return None
need={'research':120,'ui-ux-pro-max':150,'21st':120,'copy brief':200,'hero idea':60,'section variants':200,'differs from last three':100,'30 signs':60}
for k,n in need.items():
    v=sec(k)
    if v is None:bad.append(f'brief section missing: {k}')
    elif len(v.strip())<n:bad.append(f'brief section too thin: {k}')
cb=sec('copy brief') or ''
for w in ['customer','doubt','proof','tone','avoid','action']:
    if w not in cb.lower():bad.append(f'copy brief lacks: {w}')
sv=sec('section variants') or ''
if len(re.findall(r'\b\d{1,2}\s',sv))<5 and len(re.findall(r'(?:^|\s)\d{1,2}[ .]',sv))<5:bad.append('section plan lists fewer than 5 sections, each with why this business needs it')
# ---- 2. evidence that the tools were really run
for f,minlen in [('ui-ux-pro-max.txt',300),('21st.txt',120)]:
    t=rd(f'_briefs/{d}.evidence/{f}')
    if len(t)<minlen:bad.append(f'no evidence file _briefs/{d}.evidence/{f} (run the tool and save its output)')
# ---- 3. palette, fonts
hexes=set(h.upper() for h in re.findall(r'#[0-9A-Fa-f]{6}\b',sec('ui-ux-pro-max') or ''))
bhex=set(h.upper() for h in re.findall(r'#[0-9A-Fa-f]{6}\b',brief))
css_hex=set(h.upper() for h in re.findall(r'#[0-9A-Fa-f]{6}\b',css))
pal=[h for h in bhex if h in css_hex]
if len(bhex)<4:bad.append('brief names fewer than 4 palette hex colors')
elif len(pal)<4:bad.append(f'palette in brief not used in style.css ({len(pal)} of {len(bhex)} found)')
VET={'Manrope','Inter','DM Sans','Plus Jakarta Sans','Outfit','Sora','Space Grotesk','Playfair Display','Cormorant Garamond','Libre Baskerville','Work Sans','Karla','Lora','Source Serif 4','Barlow','Archivo','Cormorant'}
fams=[x.replace('+',' ') for x in re.findall(r'family=([A-Za-z0-9+]+)',page)]
if not fams:bad.append('no Google Fonts families in index.html')
for f in fams:
    if f not in VET:bad.append(f'font not on vetted list: {f}')
combo=' + '.join(fams)
log=rd('design-log.md').split('\n')
own=[i for i,l in enumerate(log) if l.startswith(f'| {d} ')]
if not own:bad.append('no design-log row for this folder')
else:
    prev=[l for l in log[:own[0]] if l.startswith('| ') and not l.startswith('| ---') and not l.startswith('| Site')][-3:]
    for l in prev:
        if combo and combo.lower() in l.lower():bad.append(f'font pairing "{combo}" already used in one of the last three sites')
        # palette hues: same primary hex reused
        for h in list(bhex)[:6]:
            pass
rm=rd('README.md')
if d not in rm:bad.append('no README row for this folder')
# ---- 4. hero says what and for whom, city and phone consistent
m=re.search(r'<h1[^>]*>(.*?)</h1>\s*(?:<[^>]+>\s*)*?<p[^>]*>(.*?)</p>',page,re.S)
h1=re.sub('<[^>]+>','',m.group(1)).strip() if m else ''
p1=re.sub('<[^>]+>','',m.group(2)).strip() if m else ''
if not re.match(r'For [A-Za-z]',p1):bad.append('first hero paragraph must start with "For <customer>"')
if len(h1.split())>9:bad.append('h1 longer than 9 words')
title=html.unescape((re.search(r'<title>(.*?)</title>',page,re.S) or [0,''])[1])
ld=re.search(r'addressLocality"\s*:\s*"([^"]+)"',page)
city=ld.group(1) if ld else ''
if not city:bad.append('JSON-LD has no addressLocality')
else:
    if city.lower() not in title.lower():bad.append(f'city "{city}" from JSON-LD not in <title>')
    if city.lower() not in (h1+' '+p1).lower():bad.append(f'city "{city}" not named in the hero')
tels=set(re.sub(r'\D','',t) for t in re.findall(r'href="tel:([^"]+)"',page))
if len(tels)!=1:bad.append(f'tel links disagree or missing: {tels}')
else:
    t=list(tels)[0][-10:]
    vis=re.sub(r'\D','',re.sub(r'<[^>]+>',' ',page))
    if t not in vis:bad.append('phone number not visible in page text')
# ---- 5. copy audit
text=html.unescape(re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>',' ',page,flags=re.S))
blocks=[html.unescape(re.sub(r'<[^>]+>',' ',b)) for b in re.findall(r'<(?:p|li|summary)[^>]*>(.*?)</(?:p|li|summary)>',page,re.S)]
BAN=['assum','probably','invented','according to','seamless','premium','oasis','lush','pretpostav','furbaby','furry family','pampered','pawsitive','luxury','elevate','unlock your','unlock the power','supercharge','game-changer','cutting-edge','robust','delve','best friend']
for w in BAN:
    if w in text.lower():bad.append(f'banned word in copy: {w}')
for blk in blocks:
    for s in re.split(r'(?<=[.!?])\s+',re.sub(r'\s+',' ',blk)):
        if len(s.split())>34:bad.append('very long sentence: '+s[:70])
if '!' in text and re.search(r'\w!\s',text):bad.append('exclamation mark in copy')
# ---- 6. gallery / price / custom / tool hand-off
if 'bf' not in page or not re.search(r'name="note"',page):bad.append('no contact form with a note field')
if 'note' not in js or 'dirty' not in js:bad.append('tool does not prefill the contact note with a dirty-flag guard')
print(d,'PROCESS OK' if not bad else 'PROCESS PROBLEMS: '+'; '.join(bad))
sys.exit(1 if bad else 0)
