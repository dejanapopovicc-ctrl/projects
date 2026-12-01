#!/usr/bin/env python3
"""Geometry checker. python3 layout-check.py <folder> [--shots]  (server on :8765)
Finds: overlapping content boxes, content spilling out of its container, clipped text, horizontal scroll, figcaption style mismatch.
Checks 1366,1024,728,390,320, default and after tool interaction."""
import sys
from playwright.sync_api import sync_playwright
d=sys.argv[1];shots='--shots' in sys.argv
JS=r"""
(()=>{
const out=[];
const vis=e=>{if(e.closest('details:not([open])')&&!e.closest('summary'))return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>0};
const floating=e=>{for(let n=e;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);const p=cs.position;if(/(auto|scroll)/.test(cs.overflowX)&&n.scrollWidth>n.clientWidth+2)return true;if(cs.transform!=='none'&&/matrix\((?!1, 0, 0, 1)/.test(cs.transform))return true;if(p==='fixed'||p==='sticky'||p==='absolute')return true;if(n.hasAttribute('data-overlap-ok'))return true}return false};
const sel='img,figcaption,h1,h2,h3,h4,p,li,dt,dd,label,button,a,td,th,caption,output,select,textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]),svg';
const els=[...document.querySelectorAll(sel)].filter(e=>vis(e)&&!floating(e)&&!e.closest('svg:not(:scope)')||e.tagName==='svg'&&vis(e)&&!floating(e));
const leaf=els.filter(e=>!els.some(o=>o!==e&&e.contains(o)));
const txt=e=>e.tagName==='IMG'||e.tagName==='SVG'||e.tagName==='svg'||(e.textContent.trim().length>0)||['INPUT','SELECT','TEXTAREA'].includes(e.tagName);
const L=leaf.filter(txt);
const name=e=>e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')+':'+(e.textContent||e.alt||'').trim().slice(0,22);
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){
 const a=L[i],b=L[j];if(a.contains(b)||b.contains(a))continue;
 let w=0,h=0;for(const A of a.getClientRects())for(const B of b.getClientRects()){const ww=Math.min(A.right,B.right)-Math.max(A.left,B.left),hh=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(ww>3&&hh>3&&ww*hh>w*h){w=ww;h=hh}}
 if(w>3&&h>3)out.push('overlap: '+name(a)+' <> '+name(b)+' ('+Math.round(w)+'x'+Math.round(h)+')');
}
// spill: visible child sticks out of a non-scrolling parent
for(const e of document.querySelectorAll('figure,li,article,section>div,.card,dl>div,tr,form>*,.wrap>*')){
 if(!vis(e)||floating(e))continue;const c=getComputedStyle(e);if(/(hidden|auto|scroll|clip)/.test(c.overflow))continue;
 const R=e.getBoundingClientRect();
 for(const k of e.querySelectorAll('figcaption,p,h2,h3,img,a,button,label,td,th')){
  if(!vis(k)||floating(k)||k.closest('svg')||k.closest('[data-overlap-ok]'))continue;
  const r=k.getBoundingClientRect();
  if(e.tagName==='TR'&&0)continue;
  if(r.bottom>R.bottom+2||r.right>R.right+2||r.left<R.left-2)out.push('spill: '+name(k)+' leaves '+name(e)+' by '+Math.round(Math.max(r.bottom-R.bottom,r.right-R.right,R.left-r.left))+'px');
 }
}
// clipped text
for(const e of document.querySelectorAll('body *')){
 if(!vis(e))continue;const c=getComputedStyle(e);
 if(/(hidden|clip)/.test(c.overflow)&&e.children.length===0&&e.textContent.trim()&&!e.closest('svg')&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)&&c.textOverflow!=='ellipsis'&&!e.closest('[data-overlap-ok]'))out.push('clipped text: '+name(e));
}
// header and button labels must stay on one line
for(const e of document.querySelectorAll('header a,header button,.btn,.call')){if(!vis(e))continue;const cs=getComputedStyle(e);const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.3;const inner=e.getBoundingClientRect().height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);if(inner>lh*1.6&&e.textContent.trim().length<40)out.push('wrapped label: '+name(e))}
// table captions must span their table
for(const c of document.querySelectorAll('caption')){if(!vis(c))continue;const t=c.closest('table').getBoundingClientRect(),r=c.getBoundingClientRect();if(r.width<t.width*0.8&&r.width<innerWidth*0.8)out.push('caption squeezed: '+Math.round(r.width)+'px of '+Math.round(t.width))}
// horizontal scroll
if(document.documentElement.scrollWidth>innerWidth)out.push('horizontal scroll '+document.documentElement.scrollWidth);
// text sticking past viewport
for(const e of L){const r=e.getBoundingClientRect();if(e.tagName!=='IMG'&&(r.right>innerWidth+1||r.left<-1))out.push('off-screen: '+name(e))}
// figcaption font must match siblings
const groups=new Map();[...document.querySelectorAll('figcaption')].filter(vis).forEach(c=>{const g=c.closest('figure').parentElement;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(c)});
groups.forEach(caps=>{if(caps.length>1){const f=new Set(caps.map(c=>{const s=getComputedStyle(c);return s.fontFamily+s.fontSize+s.fontWeight}));if(f.size>1)out.push('figcaption styles differ in one gallery');}});
return [...new Set(out)];
})()
"""
WIGGLE=r"""
document.querySelectorAll('select').forEach(s=>{if(s.options.length>1){s.selectedIndex=s.options.length-1;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}});
document.querySelectorAll('input[type=range]').forEach(r=>{r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}))});
document.querySelectorAll('input[type=checkbox]').forEach(c=>{c.click()});
document.querySelectorAll('[role=button],[tabindex="0"]:not(a)').forEach((e,i)=>{if(i<3)e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});
"""
bad=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w in(1366,1024,728,390,320):
        pg=b.new_page(viewport={'width':w,'height':900})
        pg.route('**/*unsplash*',lambda r:r.fulfill(status=200,content_type='image/png',body=open('/tmp/stub.png','rb').read()))
        pg.route('**/fonts.g*',lambda r:r.abort())
        pg.goto(f'http://localhost:8765/{d}/index.html');pg.wait_for_timeout(400)
        pg.add_style_tag(content='*{transition:none!important;animation:none!important}.rv{opacity:1!important;transform:none!important}')
        pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");pg.wait_for_timeout(1200)
        for stage in('initial','tools'):
            if stage=='tools':
                # wiggle every control so tool outputs render in non-default states
                pg.evaluate(WIGGLE)
                pg.wait_for_timeout(300)
            for m in pg.evaluate(JS):bad.append(f'{w}/{stage}: {m}')
        if shots:
            h=pg.evaluate('document.documentElement.scrollHeight');step=1500 if w>800 else 1300
            import os;os.makedirs('/tmp/shots',exist_ok=True)
            for n,y in enumerate(range(0,h,step)):
                pg.evaluate(f'scrollTo(0,{y})');pg.wait_for_timeout(80)
                pg.screenshot(path=f'/tmp/shots/{d}-{w}-{n}.png',clip={'x':0,'y':y,'width':w,'height':min(step,h-y)},full_page=True)
    b.close()
bad=sorted(set(bad))
print(d,'LAYOUT OK' if not bad else 'LAYOUT PROBLEMS:\n  '+'\n  '.join(bad[:25]))
