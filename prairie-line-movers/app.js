(function(){
var $=function(i){return document.getElementById(i)};
var D=[
 {n:'Albuquerque, NM',m:450,x:213,y:207},{n:'Atlanta, GA',m:1400,x:473,y:225},{n:'Austin, TX',m:920,x:317,y:273},
 {n:'Boise, ID',m:830,x:101,y:88},{n:'Chicago, IL',m:1000,x:435,y:112},{n:'Dallas, TX',m:800,x:328,y:238},
 {n:'Kansas City, MO',m:600,x:354,y:151},{n:'Los Angeles, CA',m:1020,x:79,y:221},{n:'Minneapolis, MN',m:920,x:369,y:70},
 {n:'Nashville, TN',m:1150,x:445,y:192},{n:'Omaha, NE',m:540,x:339,y:121},{n:'Phoenix, AZ',m:860,x:150,y:229},
 {n:'Salt Lake City, UT',m:520,x:153,y:128},{n:'Seattle, WA',m:1330,x:31,y:33}];
var HOME={x:233,y:142};
var SZ=[['Studio',1800],['1 bedroom',3000],['2 bedroom',5000],['3 bedroom',8000],['4 bedroom',11000],['5 bedrooms or more',14000]];
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
var NS='http://www.w3.org/2000/svg';
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function r10(n){return Math.round(n/10)*10}
function rate(mi){return mi<=500?.55:mi<=1000?.68:mi<=1500?.78:.88}
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

var dest=$('dest'),mon=$('mon'),map=$('map');
D.forEach(function(d,i){var o=document.createElement('option');o.value=i;o.textContent=d.n+' (about '+d.m.toLocaleString('en-US')+' miles)';dest.appendChild(o)});
dest.value=5;
var now=new Date();
MON.forEach(function(m,i){var o=document.createElement('option');o.value=i;o.textContent=m;mon.appendChild(o)});
mon.value=(now.getMonth()+1)%12;

/* map */
el('rect',{x:0,y:0,width:640,height:340,fill:'none'},map);
var grid=el('g',{stroke:'rgba(243,239,228,.12)','stroke-width':1},map);
for(var gx=40;gx<640;gx+=80)el('line',{x1:gx,y1:10,x2:gx,y2:330},grid);
for(var gy=30;gy<340;gy+=60)el('line',{x1:10,y1:gy,x2:630,y2:gy},grid);
var route=el('path',{d:'M0 0',fill:'none',stroke:'#E7A27F','stroke-width':4,'stroke-dasharray':'2 9','stroke-linecap':'round'},map);
var dots=[];
D.forEach(function(d,i){
 var g=el('g',{class:'dot',tabindex:0,role:'button','aria-label':'Choose '+d.n},map);
 el('circle',{cx:d.x,cy:d.y,r:12,fill:'transparent'},g);
 var c=el('circle',{cx:d.x,cy:d.y,r:5,fill:'#F3EFE4',opacity:.75},g);
 g.addEventListener('click',function(){dest.value=i;calc(true)});
 g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();dest.value=i;calc(true)}});
 dots.push(c);
});
el('circle',{cx:HOME.x,cy:HOME.y,r:8,fill:'#B8461A',stroke:'#F3EFE4','stroke-width':3},map);
var hl=el('text',{x:HOME.x+13,y:HOME.y-12,fill:'#F3EFE4','font-size':20},map);hl.textContent='Denver';
var dl=el('text',{x:0,y:0,fill:'#F3EFE4','font-size':20,'text-anchor':'middle'},map);
var truck=el('g',{},map);
el('rect',{x:-13,y:-8,width:17,height:12,rx:2,fill:'#F3EFE4'},truck);
el('rect',{x:5,y:-4,width:8,height:8,rx:2,fill:'#E7A27F'},truck);
el('circle',{cx:-6,cy:6,r:3,fill:'#1B1F1D'},truck);el('circle',{cx:8,cy:6,r:3,fill:'#1B1F1D'},truck);
truck.setAttribute('transform','translate('+HOME.x+' '+HOME.y+') scale(1.5)');
var anim=0,reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
function drive(d){
 var dx=d.x-HOME.x,dy=d.y-HOME.y,len=Math.sqrt(dx*dx+dy*dy);
 var cx=(HOME.x+d.x)/2,cy=(HOME.y+d.y)/2-len*.18;
 route.setAttribute('d','M'+HOME.x+' '+HOME.y+' Q'+cx+' '+cy+' '+d.x+' '+d.y);
 dots.forEach(function(c,i){c.setAttribute('r',D[i]===d?9:5);c.setAttribute('opacity',D[i]===d?1:.75);c.setAttribute('fill',D[i]===d?'#E7A27F':'#F3EFE4')});
 dl.textContent=d.n.split(',')[0];
 dl.setAttribute('x',Math.min(590,Math.max(50,d.x)));dl.setAttribute('y',d.y>HOME.y+40?d.y+30:d.y-16);
 cancelAnimationFrame(anim);
 var L=route.getTotalLength();
 function place(t){var p=route.getPointAtLength(L*t),q=route.getPointAtLength(Math.min(L,L*t+1)),a=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
  if(Math.abs(a)>90){truck.setAttribute('transform','translate('+p.x+' '+p.y+') scale(-1.5 1.5) rotate('+(180-a)+')')}
  else truck.setAttribute('transform','translate('+p.x+' '+p.y+') scale(1.5) rotate('+a+')')}
 if(reduce){place(1);return}
 var t0=null;
 function step(ts){if(t0===null)t0=ts;var t=Math.min(1,(ts-t0)/1400),e=1-Math.pow(1-t,3);place(e);if(t<1)anim=requestAnimationFrame(step)}
 anim=requestAnimationFrame(step);
}

/* numbers */
var dirty=false,last={};
function calc(animate){
 var d=D[+dest.value],sz=+document.querySelector('input[name=sz]:checked').value,pk=+document.querySelector('input[name=pk]:checked').value;
 var w=SZ[sz][1],mi=d.m,rt=rate(mi),m=+mon.value,peak=(m>=5&&m<=7);
 var line=Math.max(1200,Math.round(w*rt)),pk$=[0,w*.09,w*.22][pk],pe=peak?line*.10:0;
 var veh=$('veh').checked?650+mi*.5:0,sto=$('sto').checked?w/1000*140:0;
 var tot=line+pk$+pe+veh+sto,lo=r10(tot*.93),hi=r10(tot*1.07),days=Math.ceil(mi/450)+1;
 $('r-tot').textContent=money(lo)+' to '+money(hi);
 $('r-sub').textContent='Denver to '+d.n+', about '+mi.toLocaleString('en-US')+' miles';
 var rows=[['Weight, '+SZ[sz][0],'about '+w.toLocaleString('en-US')+' lb'],['Rate per pound',(rt*100).toFixed(0)+' cents'],['Linehaul',money(line)]];
 if(pk)rows.push([pk===1?'Packing, fragile items':'Packing, whole home',money(pk$)]);
 if(peak)rows.push(['June to August surcharge',money(pe)]);
 if(veh)rows.push(['One car',money(veh)]);
 if(sto)rows.push(['30 days of storage',money(sto)]);
 $('brk').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>'}).join('');
 $('stages').innerHTML='<li><b>Load</b>Two-day pickup window you choose</li><li><b>On the road</b>'+days+' days</li><li><b>Delivery</b>'+days+' to '+(days+2)+' days after loading</li>';
 var ex=[];if(pk)ex.push(pk===1?'pack the fragile items':'pack the whole home');if($('veh').checked)ex.push('ship one car');if($('sto').checked)ex.push('30 days of storage');
 if(!dirty)$('bf').note.value='Long-distance move from Denver, CO to '+d.n+' (about '+mi.toLocaleString('en-US')+' miles). Home: '+SZ[sz][0]+', about '+w.toLocaleString('en-US')+' lb. Loading in '+MON[m]+'.'+(ex.length?' Add: '+ex.join(', ')+'.':'')+' Estimate shown: '+money(lo)+' to '+money(hi)+', '+days+' days on the road.';
 if(last.d!==d||animate)drive(d);
 last.d=d;
}
$('ctl').addEventListener('change',function(){calc(false)});
$('bf').note.addEventListener('input',function(){dirty=true});
document.querySelectorAll('[data-dest]').forEach(function(a){a.addEventListener('click',function(){for(var i=0;i<D.length;i++)if(D[i].n===a.getAttribute('data-dest'))dest.value=i;calc(true)})});
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so a dispatcher can call you.';return}
 er.textContent='';
 location.href='mailto:ops@prairielinemovers.example?subject='+encodeURIComponent('Survey request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nFirst day to load: '+f.date.value+'\nPickup ZIP: '+f.zip.value+'\n\n'+f.note.value)});
calc(true);

/* open now, Mountain time */
(function(){
 try{
  var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),o={};
  p.forEach(function(x){o[x.type]=x.value});
  var h=+o.hour%24,wd=o.weekday,open,close;
  if(wd==='Sun'){open=false}else if(wd==='Sat'){open=h>=8&&h<14;close='2 pm'}else{open=h>=7&&h<18;close='6 pm'}
  $('open').textContent=(open?'Open now, until '+close+' Mountain time. ':'Closed now. ')+'Mon to Fri 7 am to 6 pm, Sat 8 am to 2 pm.';
 }catch(e){}
})();
})();
