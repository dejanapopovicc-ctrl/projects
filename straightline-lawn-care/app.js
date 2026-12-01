(function(){
var $=function(i){return document.getElementById(i)};
var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MI=['J','F','M','A','M','J','J','A','S','O','N','D'];
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function r5(x){return Math.round(x/5)*5}
function fmt(n){return n.toLocaleString('en-US')}
/* services: months (0-based), visits per month, price per visit by sq ft */
var S=[
 {id:'mw',name:'Mowing',price:function(s){return r5(30+.0045*s)}},
 {id:'fe',name:'Fertilizer and weed control',m:[2,4,6,8,10],price:function(s){return r5(45+.006*s)}},
 {id:'ae',name:'Aeration and overseeding',m:[8],price:function(s){return r5(90+.03*s)}},
 {id:'ed',name:'Edging and bed cleanup',m:[3,5,7],price:function(s){return r5(60+.004*s)}},
 {id:'lf',name:'Leaf cleanup',m:[9,10],price:function(s){return r5(90+.012*s)}}
];
var cal=$('cal'),dirty=false;
function cell(cls,t){var c=document.createElement('span');c.className='c'+(cls?' '+cls:'');c.setAttribute('role','cell');c.title=t;return c}
function row(label,cells,head){var r=document.createElement('div');r.className='row'+(head?' head':'');r.setAttribute('role','row');var l=document.createElement('span');l.className='lab';l.textContent=label;r.appendChild(l);cells.forEach(function(c){r.appendChild(c)});return r}
function calc(){
 var sz=+$('sz').value,mw=+document.querySelector('input[name="mw"]:checked').value;
 $('o-sz').textContent=fmt(sz)+' sq ft';
 var on={mw:mw>0,fe:$('fe').checked,ae:$('ae').checked,ed:$('ed').checked,lf:$('lf').checked};
 var rows=[],total=0,visits=0,list=[];
 cal.innerHTML='';
 var head=[];MI.forEach(function(m,i){var h=document.createElement('span');h.className='m';h.textContent=m;h.title=MO[i];head.push(h)});
 cal.appendChild(row('',head,true));
 S.forEach(function(s){
  var cs=[],n=0,pv=s.price(sz);
  for(var m=0;m<12;m++){
   var hit=false,cls='';
   if(s.id==='mw'){hit=on.mw&&m>=3&&m<=9;cls=hit?(mw===2?'on':'half'):''}
   else{hit=on[s.id]&&s.m.indexOf(m)>-1;cls=hit?(s.id==='fe'?'fe':s.id==='ae'?'ae':'on'):''}
   cs.push(cell(cls,MO[m]+(hit?': '+s.name:'')));
  }
  var cnt=s.id==='mw'?(mw===2?30:mw===1?15:0):(on[s.id]?s.m.length:0);
  cal.appendChild(row(s.name,cs));
  if(cnt){total+=cnt*pv;visits+=cnt;rows.push([s.name+', '+cnt+(cnt===1?' visit':' visits')+' at '+money(pv),money(cnt*pv)]);list.push(s.name.toLowerCase()+' ('+cnt+')')}
 });
 var mo=total/12;
 $('r-mo').textContent=total?money(mo)+' a month':'Choose a service';
 $('r-sub').textContent=total?'Twelve equal payments. '+money(total)+' a year for '+visits+' visits.':'Pick mowing or an add-on to see the price.';
 $('brk').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>'}).join('');
 if(!dirty)$('bf').note.value='Lawn of about '+fmt(sz)+' sq ft. Plan: '+(list.length?list.join(', '):'no services chosen yet')+'.'+(total?' Estimate shown: '+money(mo)+' a month, '+money(total)+' a year.':'');
}
$('ctl').addEventListener('input',calc);
$('bf').note.addEventListener('input',function(){dirty=true});
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so a technician can call you.';return}
 er.textContent='';
 location.href='mailto:ops@straightlinelawn.example?subject='+encodeURIComponent('Lawn check request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nBest day: '+f.date.value+'\nZIP: '+f.zip.value+'\n\n'+f.note.value)});
calc();
(function(){
 try{
  var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),o={};
  p.forEach(function(x){o[x.type]=x.value});
  var h=+o.hour%24,wd=o.weekday,open,close;
  if(wd==='Sun'){open=false}else if(wd==='Sat'){open=h>=8&&h<14;close='2 pm'}else{open=h>=7&&h<17;close='5 pm'}
  $('open').textContent=(open?'Open now, until '+close+' Eastern time. ':'Closed now. ')+'Mon to Fri 7 am to 5 pm, Sat 8 am to 2 pm.';
 }catch(e){}
})();
})();
