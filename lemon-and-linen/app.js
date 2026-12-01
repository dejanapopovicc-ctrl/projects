(function(){
var $=function(i){return document.getElementById(i)};
var TY={std:{n:'Standard clean',m:1,list:['Kitchen counters, sink and outside of appliances','Bathrooms scrubbed, toilets and mirrors','Floors vacuumed and mopped','Dusting of reachable surfaces','Beds made, trash taken out']},deep:{n:'Deep clean',m:1.7,list:['Everything in the standard clean','Baseboards, door frames and light switches','Inside microwave, behind-the-stove edges','Grout and shower glass scrubbed','Ceiling fans and vents dusted']},move:{n:'Move-out clean',m:1.9,list:['Everything in the deep clean','Inside all cabinets and drawers','Inside the fridge and oven','Closets wiped out','Walls spot cleaned, floors twice']}};
var RATE=42,state={};
var money=function(n){return '$'+(Math.round(n/5)*5).toLocaleString('en-US')};
var tick='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#3F5E4A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function val(n){return document.querySelector('input[name='+n+']:checked').value}
function calc(){
 var sq=+$('sq').value,bd=+$('bd').value,ba=+$('ba').value,ty=val('ty'),fr=+val('fr'),pet=$('pet').checked;
 $('o-sq').textContent=sq.toLocaleString('en-US')+' sq ft';
 var base=1+sq/900+ba*0.5+bd*0.25+(pet?0.5:0),hours=base*TY[ty].m,crew=hours>9?3:hours>4.5?2:1,onsite=hours/crew;
 var ex=[].filter.call(document.querySelectorAll('.ex:checked'),function(){return true}).map(function(e){var p=e.value.split('|');return {n:p[0],p:+p[1]}});
 var exSum=ex.reduce(function(t,x){return t+x.p},0),exH=ex.length*0.4;
 var one=(hours*RATE+exSum)*fr,lo=one*0.92,hi=one*1.08;
 var visits={'1':1,'0.9':1,'0.85':2.15,'0.8':4.3}[String(fr)];
 state={ty:ty,fr:fr,lo:lo,hi:hi,sq:sq,bd:bd,ba:ba,ex:ex,pet:pet,crew:crew,onsite:onsite+exH/crew};
 var h='<div class="pr"><span>Per visit</span><b>'+money(lo)+' to '+money(hi)+'</b></div>';
 h+='<dl class="sp"><div><dt>Crew</dt><dd>'+crew+(crew===1?' cleaner':' cleaners')+'</dd></div><div><dt>Time in your home</dt><dd>about '+(Math.round((onsite+exH/crew)*2)/2)+' hours</dd></div>';
 if(fr<1)h+='<div><dt>Each month</dt><dd>'+money(lo*visits)+' to '+money(hi*visits)+'</dd></div><div><dt>Discount</dt><dd>'+Math.round((1-fr)*100)+' percent for the regular plan</dd></div>';
 h+='</dl><h3>'+TY[ty].n+' includes</h3><ul class="inc">'+TY[ty].list.map(function(t){return '<li>'+tick+'<span>'+t+'</span></li>'}).join('')+ex.map(function(x){return '<li class="xt">'+tick+'<span>'+x.n+' <em>+'+money(x.p)+'</em></span></li>'}).join('')+'</ul>';
 h+='<p class="fine">Planning range for a home like yours. The crew confirms the price at the door before starting.</p>';
 $('out').innerHTML=h;
 var f=$('bf');if(f.note.dataset.dirty)return;f.note.value='Home '+sq.toLocaleString('en-US')+' sq ft, '+(bd||'studio')+(bd?' bed':'')+', '+ba+' bath. '+TY[ty].n+', '+({1:'one time','0.9':'monthly','0.85':'every 2 weeks','0.8':'weekly'})[String(fr)]+(pet?', pets that shed':'')+(ex.length?', extras: '+ex.map(function(x){return x.n.toLowerCase()}).join(', '):'')+'. Range shown: '+money(lo)+' to '+money(hi)+' per visit.'+(state.day?' Day: '+state.day+'.':'');
}
document.querySelectorAll('#ctl input,#ctl select').forEach(function(e){e.addEventListener('input',calc)});
// days
var days=$('days'),D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function taken(d,w){var s=d.getFullYear()*372+d.getMonth()*31+d.getDate()+w*7;s=(s*9301+49297)%233280;return s/233280<0.35}
var d0=new Date();d0.setHours(12);var k=0,n=0;
while(n<10&&k<20){k++;var d=new Date(d0.getTime()+k*864e5);if(d.getDay()===0)continue;n++;
 var box=document.createElement('div');box.className='dy';box.innerHTML='<b>'+D[d.getDay()]+' '+M[d.getMonth()]+' '+d.getDate()+'</b>';
 [['Morning','8 to 10 am'],['Afternoon','12 to 2 pm']].forEach(function(w,i){if(d.getDay()===6&&i===1)return;var b=document.createElement('button');b.type='button';var t=taken(d,i);b.textContent=w[1];if(t){b.disabled=true;b.className='tk'}
  b.onclick=function(){document.querySelectorAll('.dy button').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');state.day=D[d.getDay()]+' '+M[d.getMonth()]+' '+d.getDate()+', '+w[1];calc()};box.appendChild(b)});
 days.appendChild(box)}
calc();$('bf').note.addEventListener('input',function(){this.dataset.dirty=1});
var P=[['Standard clean, 2 bedroom home','$130 to $190','2.5 hr'],['Deep clean, 3 bedroom home','$320 to $460','5 hr'],['Move-out clean, 2 bedroom','$310 to $430','5 hr'],['Inside fridge or oven','$35 each','30 min'],['Inside windows, whole home','$85 to $240','1 to 2 hr'],['Laundry, wash and fold','$30 per load','1 hr'],['Post-party reset','from $160','2 to 3 hr'],['Recurring plan','10 to 20 percent off','every visit']];
$('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so we can confirm the day.';return}er.textContent='';
 location.href='mailto:hello@lemonandlinen.example?subject='+encodeURIComponent('Cleaning request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nAddress: '+f.addr.value+'\n\n'+f.note.value)});
})();
