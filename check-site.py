#!/usr/bin/env python3
"""Skill checklist for a demo site folder. Usage: python3 check-site.py <folder>  (needs server on :8765)"""
import sys,re,os
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright
d=sys.argv[1];bad=[]
html=open(f'{d}/index.html').read();css=open(f'{d}/style.css').read();js=open(f'{d}/app.js').read() if os.path.exists(f'{d}/app.js') else ''
allt=html+css+js
class P(HTMLParser):
    V={'meta','link','img','input','br','hr','source','path','circle','rect','text'}
    def __init__(s):super().__init__();s.st=[];s.err=[]
    def handle_starttag(s,t,a):
        if t not in s.V and not (t in('path','circle','rect','text','g','svg','title') ):s.st.append(t)
        elif t in('svg','g','title'):s.st.append(t)
    def handle_endtag(s,t):
        if t in s.V:return
        if s.st and s.st[-1]==t:s.st.pop()
        else:s.err.append(t)
p=P();p.feed(html)
if p.err or p.st:bad.append(f'tags unbalanced {p.err[:3]} {p.st[:3]}')
if re.search('[\U0001F300-\U0001FAFF☀-➿]',allt):bad.append('emoji found')
if '—' in allt or '–' in html:bad.append('long dash found')
if re.search('fraunces',allt,re.I):bad.append('Fraunces')
if re.search('cl'+'aude|anthro'+'pic',allt,re.I):bad.append('forbidden word')
if 'noindex' not in html:bad.append('no noindex')
if 'Disallow' not in open(f'{d}/robots.txt').read():bad.append('robots')
if 'class="demo"' not in html:bad.append('no demo banner')
if 'application/ld+json' not in html:bad.append('no JSON-LD')
if 'tel:' not in html:bad.append('no tel link')
for a in re.findall(r'href="#([^"]+)"',html):
    if f'id="{a}"' not in html:bad.append('missing anchor #'+a)
if '#bf' not in allt and not any(f'id="{x}"' in html for x in ('bf','f','cf','booking')):bad.append('no contact form')
_br=open(f'_briefs/{d}.md').read() if os.path.exists(f'_briefs/{d}.md') else ''
_dm=re.search(r'Dropped blocks:\s*([^\n]*)',_br);_dropped=[x.strip().lower() for x in (_dm.group(1).split(',') if _dm else [])]
for need,nm in (('id="prices"','prices'),('id="work"','work'),('id="custom"','custom'),('id="find"','find')):
    if need not in html and nm not in _dropped:bad.append('missing section '+need+' (or list it in the brief as "Dropped blocks: ..." with the reason)')

# ---- richness + process gate (added after the "sites look emptier" complaint) ----
vis_text=re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>',' ',html,flags=re.S)
nsec=len(re.findall(r'<section',html));nw=len(vis_text.split())
if nsec<5:bad.append(f"only {nsec} sections (need 5+; the number follows the business, not a quota)")
if nw<350:bad.append(f"only {nw} words of copy (need 350+)")
br=f'_briefs/{d}.md'
if not os.path.exists(br):bad.append('no design brief '+br)
else:
    bt=open(br).read().lower()
    for k in('ui-ux-pro-max','21st','copy brief','30 signs','hero idea','section variants','differs from last three','research'):
        if k not in bt:bad.append(f'brief lacks "{k}"')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w in(1366,390):
        pg=b.new_page(viewport={'width':w,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*unsplash*',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#789"/></svg>'))
        pg.route('**/fonts.g*',lambda r:r.abort())
        pg.goto(f'http://localhost:8765/{d}/index.html');pg.wait_for_timeout(300)
        if errs:bad.append(f'js errors {w}: {errs[:2]}')
        sw=pg.evaluate('document.documentElement.scrollWidth')
        if sw>w:bad.append(f'horizontal scroll {w}: {sw}')
        cw=pg.evaluate("(()=>{const c=document.querySelector('.pt caption');return c?c.getBoundingClientRect().width:999})()")
        if cw<w*0.6 and w==390:bad.append(f'table caption squeezed {cw}')
        small=pg.evaluate("[...document.querySelectorAll('a,button,input,select,textarea')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<40&&e.tagName!=='A')&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.cluster,svg')&&e.type!=='checkbox'&&e.type!=='radio'&&e.type!=='range'}).length")
        if small:bad.append(f'{small} small touch targets at {w}')
        h1=pg.evaluate("document.querySelectorAll('h1').length")
        if h1!=1:bad.append(f'h1 count {h1}')
        if w==390:
            hero=pg.evaluate("(()=>{const h=document.querySelector('h1');const s=h.closest('section,header,div.hero')||h.parentElement;return {h:h.textContent.trim(),t:s.innerText}})()")
            if not __import__('re').search(r'\bFor [A-Za-z]',hero['t']):bad.append('hero does not say who it is for (needs a sentence starting "For ...")')
            if len(hero['h'].split())>9:bad.append('h1 longer than 9 words')
            if not __import__('re').search(r'dog|patio|fire pit|garden|desert|native|move|senior|lawn|car|auto|hair|salon|clean|mov|lawn|garden|plumb|heat|cool|HVAC|pet|groom|walk|board|repair|tire|barber|counsel|therap|florist|flower|bouquet|cake|bak|restaurant|tattoo|dental|dentist|construct|contractor|building|roof',hero['h'],__import__('re').I):bad.append('h1 does not name what the business does')
        imgs=pg.evaluate("[...document.images].filter(i=>!i.alt).length")
        if imgs:bad.append(f'{imgs} images without alt')
    b.close()
print(d,'OK' if not bad else 'PROBLEMS: '+'; '.join(bad))
