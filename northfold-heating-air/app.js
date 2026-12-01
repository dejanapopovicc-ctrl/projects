(function(){
var $=function(i){return document.getElementById(i)};
var INS=[45,35,25],CL=[0.7,1,1.2],INSC=[1.3,1,0.75],CLC=[0.6,1,1.25];
var CPS={gas:0.85,oil:1.45,elec:1.9,hp:0.9},HPF={gas:0.92,oil:0.55,elec:0.45,hp:0.75};
var NAME={gas:'gas furnace',oil:'oil system',elec:'electric baseboard',hp:'older heat pump'};
var money=function(n){return '$'+(Math.round(n/50)*50).toLocaleString('en-US')},m10=function(n){return '$'+(Math.round(n/10)*10).toLocaleString('en-US')};
var state={};
function calc(){
 var sq=+$('sq').value,ins=+$('ins').value,cl=+$('cl').value,cur=$('cur').value,age=+$('ag').value;
 $('o-sq').textContent=sq.toLocaleString('en-US')+' sq ft';$('o-ag').textContent=age===1?'1 year':age+' years';
 var load=sq*INS[ins]*CL[cl],tons=Math.min(5,Math.max(1.5,Math.round(load/18000*2)/2));
 var now=sq*CPS[cur]*INSC[ins]*CLC[cl]*(1+Math.min(age,20)*0.008);
 var neu=sq*CPS[cur]*INSC[ins]*CLC[cl]*HPF[cur];
 var lo=tons*5000,hi=tons*7400;
 if(cur==='oil'){lo+=1200;hi+=2200}if(cur==='elec'){lo+=3800;hi+=9000}
 var save=now-neu,pay=save>0?((lo+hi)/2)/save:99;
 var title,why,sys,lo2=lo,hi2=hi,neu2=neu,tag='';
 if(cur==='gas'){
  if(age<10){title='Keep your furnace';why='It is young enough that a replacement will not pay back. If the air conditioner is old, replace only that.';sys='No major work';lo2=0;hi2=0;neu2=now;tag='k'}
  else if(pay<=14&&cl<2){title='Heat pump with furnace backup';why='The heat pump runs most of the winter and the furnace covers the coldest nights.';sys=tons+' ton cold-climate heat pump, furnace kept as backup';tag='h'}
  else{title='High-efficiency furnace';why='With gas heat and cold winters a heat pump does not pay back quickly. A new furnace is the safer choice.';sys='Two-stage high-efficiency gas furnace';lo2=5800;hi2=9500;neu2=now*0.82;tag='f'}}
 else if(cur==='hp'){
  if(age<12){title='Keep it, service it';why='An older heat pump with life left is cheaper to tune up than to replace.';sys='Tune-up and a defrost check';lo2=129;hi2=420;neu2=now*0.95;tag='k'}
  else{title='Replace with a cold-climate heat pump';why='Newer models keep heating at much lower outdoor temperatures and use less power.';sys=tons+' ton cold-climate heat pump';tag='h'}}
 else{title='Cold-climate heat pump';why=cur==='oil'?'Oil is the most expensive way to heat. A heat pump cuts the running bill sharply.':'Baseboard heat is the most expensive electric option. A heat pump delivers the same warmth for far less power.';sys=tons+' ton cold-climate heat pump'+(cl===2?' with electric backup':'');tag='h'}
 var sv=now-neu2,pb=(lo2+hi2)/2>0&&sv>0?((lo2+hi2)/2)/sv:0;
 state={title:title,sys:sys,sq:sq,cur:cur,age:age,lo:lo2,hi:hi2};
 var max=Math.max(now,neu2,1);
 var h='<div class="ver"><span>Our answer</span><b>'+title+'</b></div><p class="why">'+why+'</p>';
 h+='<dl class="sp"><div><dt>What we would put in</dt><dd>'+sys+'</dd></div><div><dt>Installed cost</dt><dd>'+(hi2?(lo2===hi2?m10(lo2):m10(lo2)+' to '+m10(hi2)):'None')+'</dd></div>';
 h+='<div><dt>Heating bill per year</dt><dd class="bars"><span class="br"><i style="width:'+Math.round(now/max*100)+'%"></i><em>Now '+money(now)+'</em></span><span class="br n"><i style="width:'+Math.round(neu2/max*100)+'%"></i><em>After '+money(neu2)+'</em></span></dd></div>';
 h+='<div><dt>Saving per year</dt><dd>'+(sv>25?money(sv):'Little to none')+'</dd></div>';
 h+='<div><dt>Pays back in</dt><dd>'+(pb>0&&pb<40?(pb<1?'under a year':Math.round(pb)+' years'):'Not the reason to do this')+'</dd></div></dl>';
 h+='<button class="btn" id="bk" type="button">Book a home visit</button><p class="fine">Planning figures from simple averages for a home your size. Rebates and utility incentives can lower the price, and we check which apply before quoting.</p>';
 $('out').innerHTML=h;
 $('bk').onclick=function(){var f=$('bf');if(!f.note.dataset.dirty)f.note.value='Home '+state.sq.toLocaleString('en-US')+' sq ft, heating with '+NAME[state.cur]+', '+state.age+' years old. Advisor said: '+state.title+' ('+state.sys+').';$('book').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.name.focus({preventScroll:true})},500)};
}
['sq','ins','cl','cur','ag'].forEach(function(i){$(i).addEventListener('input',calc)});calc();
var P=[['Furnace or AC tune-up','$119 to $129','1 hr'],['Heat pump, installed, per ton','$5,000 to $7,400','1 to 2 days'],['High-efficiency gas furnace, installed','$5,800 to $9,500','1 day'],['Ductless mini-split, one room','$3,400 to $5,200','1 day'],['Smart thermostat','$189','45 min'],['Duct sealing and testing','$650 to $1,800','half day'],['Heating emergency call-out','$159','1 to 2 hr'],['Whole-home load calculation','free with a quote','1 visit']];
$('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so we can book the visit.';return}er.textContent='';
 location.href='mailto:office@northfoldheatingair.example?subject='+encodeURIComponent('Home visit request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nAddress: '+f.addr.value+'\n\n'+f.note.value)});
})();
(function(){var n=document.querySelector('#bf textarea[name=note]');if(n)n.addEventListener('input',function(){n.dataset.dirty='1';});})();
