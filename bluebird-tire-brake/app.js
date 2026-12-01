(function(){
// [name, interval miles, interval months or 0, low, high, severe-sensitive]
var J=[
['Oil and filter change',5000,6,79,119,1],['Tire rotation',7500,0,35,35,1],['Cabin air filter',15000,12,45,69,0],['Brake inspection',15000,12,0,0,1],
['Engine air filter',20000,0,49,79,0],['Wheel alignment',25000,0,119,119,0],['Brake fluid exchange',30000,24,119,159,1],['Wiper blades',0,12,29,59,0],
['Coolant service',60000,60,149,219,0],['Spark plugs',60000,0,189,420,0],['Transmission fluid',60000,0,190,320,1],['Battery test and replacement',0,48,180,320,0],
['Four new tires',50000,0,560,980,1],['Timing belt',90000,96,650,1100,0]];
var mi=document.getElementById('mi'),age=document.getElementById('age'),dr=document.getElementById('dr'),odo=document.getElementById('odo');
for(var a=0;a<=15;a++){var o=document.createElement('option');o.value=a;o.textContent=a===0?'Under 1':a+(a===15?' or more':'');if(a===5)o.selected=true;age.appendChild(o)}
var usd=function(n){return '$'+n.toLocaleString('en-US')},rg=function(l,h){return l===h?(l?usd(l):'No charge'):usd(l)+' to '+usd(h)};
var cur={now:[],soon:[]};
function calc(){
 var m=+mi.value,y=+age.value,f=+dr.value,now=[],soon=[];
 J.forEach(function(j){
  var iv=j[1]?Math.round(j[1]*(j[5]?f:1)/500)*500:0,st=null,why='';
  if(iv){var rem=(iv-m%iv)%iv,past=m%iv;
   if(m>=iv*0.9&&(past<iv*0.12||rem<=iv*0.1)&&m>0){st='now';why=past<iv*0.12&&past>0?'Passed '+iv.toLocaleString('en-US')+' mile mark':'Due at '+(m+rem).toLocaleString('en-US')+' miles'}
   else if(rem>0&&rem<=5000&&m>=iv*0.5){st='soon';why='Due at '+(m+rem).toLocaleString('en-US')+' miles'}}
  if(j[2]&&y*12>=j[2]){var mo=j[2],n=Math.floor(y*12/mo);if(!st&&(y*12)%mo<12&&y>0){st='now';why=(mo===12?'Yearly':mo>12?'Every '+(mo/12)+' years':'Every '+mo+' months')+', car is '+(y===1?'1 year':y+' years')+' old'}}
  if(j[0]==='Battery test and replacement'&&y>=4&&y<=7){st='now';why='Batteries often fade at 4 to 6 years'}
  if(j[0]==='Brake inspection'&&m<15000&&y<1)st=null;
  if(st)(st==='now'?now:soon).push({n:j[0],l:j[3],h:j[4],w:why});
 });
 cur={now:now,soon:soon};render(m);
}
function lst(id,a){document.getElementById(id).innerHTML=a.length?a.map(function(x){return '<li><span><b>'+x.n+'</b><small>'+x.w+'</small></span><em>'+rg(x.l,x.h)+'</em></li>'}).join(''):'<li class="none">Nothing here at this mileage.</li>'}
function render(m){
 var s=String(m).padStart(6,'0');odo.innerHTML=s.split('').map(function(c){return '<i>'+c+'</i>'}).join('');
 lst('now',cur.now);lst('soon',cur.soon);
 var lo=cur.now.reduce(function(t,x){return t+x.l},0),hi=cur.now.reduce(function(t,x){return t+x.h},0);
 document.getElementById('tot').innerHTML=cur.now.length?'<small>Due now, '+cur.now.length+(cur.now.length===1?' job':' jobs')+'</small><b>'+rg(lo,hi)+'</b>':'<small>Due now</small><b>Nothing urgent</b>'}
[mi,age,dr].forEach(function(e){e.addEventListener('input',calc)});calc();
document.getElementById('bf').note.addEventListener('input',function(){this.dataset.dirty='1'});
document.getElementById('bk').onclick=function(){var f=document.getElementById('bf');
 if(!f.note.dataset.dirty)f.note.value='Mileage '+(+mi.value).toLocaleString('en-US')+', car age '+age.value+' years. Please do: '+(cur.now.length?cur.now.map(function(x){return x.n}).join(', '):'general inspection')+'.';
 document.getElementById('book').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.name.focus({preventScroll:true})},500)};
var P=[['Oil and filter change, full synthetic','$79 to $119','45 min'],['Front brake pads and rotors','$280 to $520 per axle','2 hr'],['Four tires mounted and balanced','from $560','1.5 hr'],['Tire rotation','$35','30 min'],['Wheel alignment','$119','1 hr'],['Brake fluid exchange','$119 to $159','45 min'],['Battery test and replacement','$180 to $320','30 min'],['Winter wheel swap, per car','$49','45 min']];
document.getElementById('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
document.getElementById('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=document.getElementById('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so we can confirm the day.';return}er.textContent='';
 location.href='mailto:desk@bluebirdtirebrake.example?subject='+encodeURIComponent('Drop-off request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nCar: '+f.car.value+'\nDay: '+f.day.value+'\n\n'+f.note.value)});
})();
