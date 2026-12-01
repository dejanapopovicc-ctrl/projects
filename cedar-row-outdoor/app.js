(function(){
var $=function(i){return document.getElementById(i)};
var NS='http://www.w3.org/2000/svg';
var MAT=[{n:'Concrete pavers',r:19},{n:'Stamped concrete',r:15},{n:'Natural flagstone',r:34},{n:'Bluestone',r:39}];
var MIN=3500,FIRE=1600,WALL=90,PERG=5500,LIGHT=140,PX=10;
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function r50(x){return Math.round(x/50)*50}
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
var dirty=false;
var DEFS='<defs>'+
'<pattern id="m0" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="#B8B3AB"/><path d="M0 .5h20M0 5.5h20M.5 0v5M10.5 5v5" stroke="#8F8A82" stroke-width="1" fill="none"/></pattern>'+
'<pattern id="m1" width="40" height="30" patternUnits="userSpaceOnUse"><rect width="40" height="30" fill="#CDBDA2"/><path d="M0 10Q20 4 40 10M0 24Q20 30 40 24M14 0Q18 14 12 30M32 0Q36 12 30 30" stroke="#A8957A" stroke-width="1.2" fill="none"/></pattern>'+
'<pattern id="m2" width="70" height="56" patternUnits="userSpaceOnUse"><rect width="70" height="56" fill="#B99573"/><path d="M0 14L22 8L44 16L70 6M22 8L26 34L8 44L0 38M44 16L50 40L26 34M50 40L70 34M8 44L18 56M26 34L40 56M50 40L62 56" stroke="#8B6A4C" stroke-width="1.3" fill="none"/></pattern>'+
'<pattern id="m3" width="40" height="30" patternUnits="userSpaceOnUse"><rect width="40" height="30" fill="#7F93A0"/><path d="M0 .5h40M0 15.5h40M.5 0v15M20.5 15v15" stroke="#5F7380" stroke-width="1.2" fill="none"/></pattern>'+
'</defs>';
function draw(s){
 var svg=$('plan');svg.innerHTML=DEFS;
 var w=s.w,d=s.d,x0=(480-w*PX)/2,y0=34,pw=w*PX,ph=d*PX,wt=s.sw?14:0;
 el('rect',{x:0,y:0,width:480,height:28,fill:'#2B3338'},svg);
 var t=el('text',{x:240,y:19,fill:'#F2EFE9','font-size':16,'text-anchor':'middle','font-family':'Sora,system-ui,sans-serif'},svg);t.textContent='House wall';
 el('rect',{x:x0,y:y0,width:pw,height:ph,fill:'url(#m'+s.mat+')',stroke:'#1B242B','stroke-width':2},svg);
 if(s.sw){el('rect',{x:x0,y:y0+ph-wt,width:pw,height:wt,fill:'#5C686E',stroke:'#1B242B','stroke-width':1.5},svg)}
 if(s.pg){
  var g=el('g',{},svg);
  el('rect',{x:x0+2,y:y0+2,width:120,height:120,fill:'rgba(180,85,45,.12)',stroke:'#B4552D','stroke-width':2,'stroke-dasharray':'6 4'},g);
  for(var i=1;i<10;i++)el('path',{d:'M'+(x0+2)+' '+(y0+2+i*12)+'h120',stroke:'#B4552D','stroke-width':3},g);
  el('path',{d:'M'+(x0+2)+' '+(y0+2)+'v120M'+(x0+122)+' '+(y0+2)+'v120',stroke:'#7A3414','stroke-width':4},g);
 }
 if(s.fp){
  var cx=s.pg?x0+122+(pw-122)/2:240,cy=y0+(ph-wt)/2;
  el('circle',{cx:cx,cy:cy,r:22,fill:'#4A4540',stroke:'#1B242B','stroke-width':2},svg);
  el('circle',{cx:cx,cy:cy,r:12,fill:'#E07B2E'},svg);
 }
 if(s.lt){
  var n=s.lights,L=2*ph+pw,off=9;
  for(var k=0;k<n;k++){
   var p=(k+.5)*L/n,x,y;
   if(p<ph){x=x0-off;y=y0+ph-p}else if(p<ph+pw){x=x0+(p-ph);y=y0+ph+off}else{x=x0+pw+off;y=y0+ph-(p-ph-pw)}
   el('circle',{cx:x,cy:y,r:3.5,fill:'#F2B84B',stroke:'#1B242B','stroke-width':1},svg);
  }
 }
 var tw=el('text',{x:240,y:y0+ph+(s.lt?30:24),'text-anchor':'middle','font-size':17,'font-weight':600,fill:'#1B242B','font-family':'Sora,system-ui,sans-serif'},svg);tw.textContent=w+' ft';
 var td=el('text',{x:x0-(s.lt?22:14),y:y0+ph/2,'text-anchor':'middle','font-size':17,'font-weight':600,fill:'#1B242B','font-family':'Sora,system-ui,sans-serif',transform:'rotate(-90 '+(x0-(s.lt?22:14))+' '+(y0+ph/2)+')'},svg);td.textContent=d+' ft';
}
function calc(){
 var w=+$('w').value,d=+$('d').value,mat=+document.querySelector('input[name="mat"]:checked').value;
 $('o-w').textContent=w+' ft';$('o-d').textContent=d+' ft';
 var can=w>=18&&d>=12,pgBox=$('pg2');
 pgBox.disabled=!can;if(!can)pgBox.checked=false;
 $('pnote').textContent=can?'':'A pergola needs a patio at least 18 ft wide and 12 ft deep.';
 var s={w:w,d:d,mat:mat,fp:$('fp').checked,sw:$('sw').checked,pg:pgBox.checked,lt:$('lt').checked};
 s.lights=Math.max(4,Math.round((2*d+w)/9));
 var area=w*d,m=MAT[mat],base=Math.max(MIN,area*m.r),rows=[],total=base,list=[];
 rows.push([m.n+', '+area+' sq ft at '+money(m.r)+(area*m.r<MIN?' (minimum job)':''),money(base)]);
 if(s.fp){total+=FIRE;rows.push(['Stone fire pit',money(FIRE)]);list.push('fire pit')}
 if(s.sw){var c=w*WALL;total+=c;rows.push(['Seating wall, '+w+' ft at '+money(WALL),money(c)]);list.push('seating wall')}
 if(s.pg){total+=PERG;rows.push(['Cedar pergola, 12 by 12 ft',money(PERG)]);list.push('cedar pergola')}
 if(s.lt){var lc=s.lights*LIGHT;total+=lc;rows.push(['Lights, '+s.lights+' fixtures at '+money(LIGHT),money(lc)]);list.push('low voltage lights')}
 var lo=r50(total*.92),hi=r50(total*1.12);
 var days=Math.ceil(area/160)+(s.sw?Math.ceil(w/20):0)+(s.pg?2:0)+(s.fp?1:0);
 $('r-tot').textContent=money(lo)+' to '+money(hi);
 $('r-sub').textContent='About '+days+' working days on site. Patio '+w+' by '+d+' ft, '+area+' sq ft.';
 $('brk').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>'}).join('')+'<div><dt>Midpoint before the site visit</dt><dd>'+money(total)+'</dd></div>';
 draw(s);
 if(!dirty)$('bf').note.value='Patio about '+w+' by '+d+' ft ('+area+' sq ft), '+m.n.toLowerCase()+(list.length?', with '+list.join(', '):'')+'. Estimate shown: '+money(lo)+' to '+money(hi)+', about '+days+' working days.';
}
$('ctl').addEventListener('input',calc);
$('bf').note.addEventListener('input',function(){dirty=true});
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so a designer can call you.';return}
 er.textContent='';
 location.href='mailto:ops@cedarrow.example?subject='+encodeURIComponent('Site visit request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nBest day: '+f.date.value+'\nZIP: '+f.zip.value+'\n\n'+f.note.value)});
calc();
(function(){
 try{
  var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Boise',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),o={};
  p.forEach(function(x){o[x.type]=x.value});
  var h=+o.hour%24,wd=o.weekday,open,close;
  if(wd==='Sun'){open=false}else if(wd==='Sat'){open=h>=8&&h<13;close='1 pm'}else{open=h>=7&&h<17;close='5 pm'}
  $('open').textContent=(open?'Open now, until '+close+' Mountain time. ':'Closed now. ')+'Mon to Fri 7 am to 5 pm, Sat 8 am to 1 pm.';
 }catch(e){}
})();
})();
