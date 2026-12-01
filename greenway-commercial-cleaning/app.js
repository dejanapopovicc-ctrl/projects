(function(){
var $=function(i){return document.getElementById(i)};
var DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
var PAT={1:[2],2:[1,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
for(var i=1;i<=12;i++){var o=document.createElement('option');o.textContent=i;if(i===3)o.selected=true;$('rr').appendChild(o)}
var TASKS=[['Trash and recycling emptied',function(){return true}],['Restrooms cleaned and restocked',function(){return true}],['Floors vacuumed',function(){return true}],['Breakroom and kitchen wiped',function(){return true}],['Hard floors mopped',function(k,n,t){return t>=1.4||k%2===0||n<=2}],['Desks and surfaces dusted',function(k){return k%2===0}],['Touch points disinfected',function(k,n,t){return t>=1.4||k%2===0}],['Glass doors and partitions',function(k){return k===0}]];
var money=function(n){return '$'+(Math.round(n/10)*10).toLocaleString('en-US')};
var st={};
function val(n){return document.querySelector('input[name='+n+']:checked').value}
function calc(){
 var sq=+$('sq').value,rr=+$('rr').value,fl=+$('fl').value,ty=+val('ty'),vw=+val('vw'),ex=[].map.call(document.querySelectorAll('.ex:checked'),function(e){return e.value});
 $('o-sq').textContent=sq.toLocaleString('en-US')+' sq ft';
 var per=Math.max(65,(sq*0.0085*ty+rr*6)*(1+(fl-1)*0.04)),hours=per/38,crew=Math.ceil(hours/4),on=hours/crew;
 var mo=per*vw*4.33*(vw>=5?0.92:1),extra=0,names=[];
 if(ex.indexOf('w')>-1){extra+=Math.max(90,sq*0.015);names.push('inside windows')}
 if(ex.indexOf('c')>-1){extra+=sq*0.22/3;names.push('carpet extraction')}
 if(ex.indexOf('s')>-1){extra+=sq*0.55/6;names.push('strip and wax')}
 if(ex.indexOf('p')>-1){extra+=45+rr*14;names.push('restroom supplies')}
 var lo=(mo+extra)*0.92,hi=(mo+extra)*1.08;
 var tn={1:'office',1.6:'clinic',0.9:'shop',1.4:'gym or studio'}[ty];
 st={lo:lo,hi:hi,sq:sq,rr:rr,fl:fl,tn:tn,vw:vw,names:names,crew:crew};
 var h='<div class="pr"><span>Per month</span><b>'+money(lo)+' to '+money(hi)+'</b></div><dl class="sp"><div><dt>Per visit</dt><dd>'+money(per*0.92)+' to '+money(per*1.08)+'</dd></div><div><dt>Crew each night</dt><dd>'+crew+(crew===1?' cleaner':' cleaners')+'</dd></div><div><dt>Time on site</dt><dd>about '+(Math.round(on*2)/2)+' hours, from 6 pm</dd></div>'+(vw>=5?'<div><dt>Plan discount</dt><dd>8 percent for five or more nights</dd></div>':'')+'</dl><p class="fine">Planning range for a space like yours. The price is fixed after a free walk-through.</p>';
 $('out').innerHTML=h;
 var pat=PAT[vw],rows=TASKS.map(function(t){return '<tr><th scope="row">'+t[0]+'</th>'+DAYS.map(function(d,di){var k=pat.indexOf(di),on=k>-1&&t[1](k,vw,ty);return '<td class="'+(on?'y':'n')+'" aria-label="'+d+(on?': done':': not done')+'">'+(on?'<i></i>':'')+'</td>'}).join('')+'</tr>'}).join('');
 $('mx').innerHTML='<h3>What happens on which night</h3><table class="tm"><thead><tr><th scope="col">Task</th>'+DAYS.map(function(d,di){return '<th scope="col"'+(pat.indexOf(di)>-1?' class="vis"':'')+'>'+d+'</th>'}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table><p class="fine">Monthly: high dusting, vents and baseboards. Dots show the nights we are in.</p>';
 var f=$('bf');if(f.note.dataset.dirty)return;
 f.note.value='Space: '+sq.toLocaleString('en-US')+' sq ft '+tn+', '+rr+' restrooms, '+fl+(fl===1?' floor':' floors')+'. '+vw+(vw===1?' visit':' visits')+' per week'+(names.length?', extras: '+names.join(', '):'')+'. Range shown: '+money(lo)+' to '+money(hi)+' per month.';
}
document.querySelectorAll('#ctl input,#ctl select').forEach(function(e){e.addEventListener('input',calc)});
$('bf').note.addEventListener('input',function(){this.dataset.dirty=1});calc();
var P=[['Office, 5,000 sq ft, 3 nights a week','from $850 per month','2 hr per night'],['Clinic, 5,000 sq ft, 3 nights a week','from $1,100 per month','2.5 hr per night'],['Carpet extraction','$0.22 per sq ft','by area'],['Strip and wax hard floors','$0.55 per sq ft','1 to 2 nights'],['Inside windows, monthly','from $90 per month','1 to 2 hr'],['After-build clean','from $0.35 per sq ft','1 to 3 days'],['Restroom supplies','$45 plus $14 per restroom','monthly'],['Day porter, per hour','$34','on request']];
$('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so we can book the walk-through.';return}er.textContent='';
 location.href='mailto:bids@greenwaycleaning.example?subject='+encodeURIComponent('Walk-through request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nCompany: '+f.addr.value+'\n\n'+f.note.value)});
})();
