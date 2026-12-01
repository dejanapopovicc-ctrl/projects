(function(){
var $=function(i){return document.getElementById(i)},NS='http://www.w3.org/2000/svg';
var R=[['liv','Living room',10,10,200,140],['kit','Kitchen',210,10,120,100],['bed1','Bedroom 1',330,10,80,140],['bath','Bath',210,110,120,40],['off','Office',10,150,110,140],['bed2','Bedroom 2',120,150,120,140],['gar','Garage',240,150,70,140],['bon','Bonus room above garage',310,150,100,140]];
var SY=[['hot','Too hot','#F9A47B'],['humid','Damp and sticky','#8CCBEA'],['noisy','Noisy','#F2B7C6'],['dusty','Dusty','#DCCBA4'],['weak','Weak airflow','#A9D8B8']];
var FIX={
hot:[['Airflow, charge and duct balance check',129,380],['Seal leaking ducts or add a return',650,1800]],
humid:[['Coil and drain clean, fan setting check',149,329],['Whole-home dehumidifier',1650,2900]],
noisy:[['Blower clean and balance',149,360],['Replace loose or undersized duct run',380,900]],
dusty:[['Better filter and a seal check',120,260],['Duct cleaning and sealing',650,1400]],
weak:[['Find the crushed or blocked duct',220,680],['Blower motor or new duct run',480,1100]]};
var OVR={'bon:hot':[['Dedicated ductless unit for the room',3400,5200],['Add a return and balance the duct',650,1800]],'kit:hot':[['Check airflow and range hood makeup air',129,380],['Dedicated supply duct',420,1100]],'kit:humid':[['Exhaust fan and drain check',149,329],['Whole-home dehumidifier',1650,2900]]};
var st={},cur=null;
var pl=$('pl');function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
pl.appendChild(el('rect',{x:5,y:5,width:410,height:290,rx:8,fill:'#fff',stroke:'#07373F','stroke-width':4}));
R.forEach(function(r){var g=el('g',{class:'rm','data-id':r[0],tabindex:0,role:'button','aria-label':r[1]});
 var rc=el('rect',{x:r[2]+2,y:r[3]+2,width:r[4]-4,height:r[5]-4,rx:4,fill:'#fff',stroke:'#07373F','stroke-width':2.5});
 var t=el('text',{x:r[2]+r[4]/2,y:r[3]+r[5]/2,'text-anchor':'middle','font-size':14,'font-family':'Karla,sans-serif','font-weight':700,fill:'#07373F'});
 var parts=r[1].split(' above ');parts=r[1]==='Bonus room above garage'?['Bonus room','over garage']:[r[1]];
 parts.forEach(function(p,i){var s=el('tspan',{x:r[2]+r[4]/2,dy:i?16:(parts.length>1?-4:4)});s.textContent=p;t.appendChild(s)});
 var tag=el('text',{x:r[2]+r[4]/2,y:r[3]+r[5]/2+(parts.length>1?34:22),'text-anchor':'middle','font-size':13,'font-family':'Karla,sans-serif',fill:'#07373F',class:'tg'});
 g.appendChild(rc);g.appendChild(t);g.appendChild(tag);pl.appendChild(g);
 function pick(){cur=r[0];sel();draw()}g.addEventListener('click',pick);g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})});
function draw(){R.forEach(function(r){var g=pl.querySelector('[data-id='+r[0]+']'),s=st[r[0]],c=SY.filter(function(x){return x[0]===s})[0];
 g.querySelector('rect').setAttribute('fill',c?c[2]:'#fff');g.querySelector('rect').setAttribute('stroke-width',cur===r[0]?5:2.5);g.querySelector('.tg').textContent=c?c[1]:'';g.setAttribute('aria-pressed',!!c)});report()}
function sel(){var r=R.filter(function(x){return x[0]===cur})[0];$('sy').hidden=false;$('hint').hidden=true;$('sy-l').textContent='What is it like in the '+r[1].toLowerCase()+'?';
 var b=$('sy-b');b.innerHTML='';[['ok','All fine','#fff']].concat(SY).forEach(function(s){var l=document.createElement('label'),i=document.createElement('input');i.type='radio';i.name='sy';i.value=s[0];if((st[cur]||'ok')===s[0])i.checked=true;
 i.onchange=function(){if(s[0]==='ok')delete st[cur];else st[cur]=s[0];draw()};l.appendChild(i);var sp=document.createElement('span');sp.textContent=s[1];l.appendChild(sp);b.appendChild(l)})}
$('rs').onclick=function(){st={};cur=null;$('sy').hidden=true;$('hint').hidden=false;draw()};
var money=function(n){return '$'+n.toLocaleString('en-US')};
function report(){
 var ids=Object.keys(st),o=$('out');
 if(!ids.length){o.innerHTML='<p class="pick">Everything is marked fine. Tap a room that is too hot, damp, noisy, dusty or has weak airflow.</p>';return}
 var lo=0,hi=0,rows='',cnt={};
 R.forEach(function(r){var s=st[r[0]];if(!s)return;cnt[s]=(cnt[s]||0)+1;var f=OVR[r[0]+':'+s]||FIX[s],lab=SY.filter(function(x){return x[0]===s})[0][1];
  lo+=f[0][1];hi+=f[0][2];
  rows+='<li><b>'+r[1]+': '+lab.toLowerCase()+'</b><span>Start with: '+f[0][0]+' <em>'+money(f[0][1])+' to '+money(f[0][2])+'</em></span><span class="alt">If that is not enough: '+f[1][0]+' <em>'+money(f[1][1])+' to '+money(f[1][2])+'</em></span></li>'});
 var note='',n=ids.length,sys=false;
 if(cnt.hot>=3){sys=true;note='Three or more hot rooms points at the whole system, not the ducts. Most often the system is low on refrigerant or too small for the house. One full system check ($129) will tell.';lo=129;hi=380}
 else if(cnt.humid>=3){sys=true;note='Damp air in most rooms usually means an oversized unit that switches off before it dries the air. A fan-setting change and a coil clean often fixes it.';lo=149;hi=329}
 else if(cnt.dusty>=3){sys=true;note='Dust in most rooms points at the filter and leaking return ducts. Start with a better filter and a leak check.';lo=120;hi=260}
 var score=Math.max(20,100-n*12);
 var h='<div class="sc"><span>Comfort score</span><b>'+score+'<small> of 100</small></b></div>';
 if(note)h+='<p class="nt">'+note+'</p>';
 h+='<ul class="fx">'+rows+'</ul><p class="rng">'+(sys?'Likely one cause. Start here: ':'Start with the first fixes: ')+'<b>'+money(lo)+' to '+money(hi)+'</b></p><button class="btn dk" id="bk" type="button">Book a comfort visit</button><p class="fine">Planning ranges. The technician measures each room and confirms the price before starting.</p>';
 o.innerHTML=h;
 $('bk').onclick=function(){var f=$('bf'),t=R.filter(function(r){return st[r[0]]}).map(function(r){return r[1]+': '+SY.filter(function(x){return x[0]===st[r[0]]})[0][1].toLowerCase()});
  if(!f.note.dataset.dirty)f.note.value='Rooms: '+t.join('; ')+'. Starting range shown: '+money(lo)+' to '+money(hi)+'.';$('book').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.name.focus({preventScroll:true})},500)};
}
draw();
var P=[['AC tune-up','$119','1 hr'],['Full system check with refrigerant test','$129','1.5 hr'],['Smart thermostat, installed','$189','45 min'],['Duct sealing and testing','$650 to $1,800','half day'],['Ductless mini-split, one room','$3,400 to $5,200','1 day'],['New AC, 3 ton, installed','$6,400 to $9,800','1 day'],['Whole-home dehumidifier','$1,650 to $2,900','half day'],['Same-day summer call-out','$99','1 to 3 hr']];
$('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so we can book the visit.';return}er.textContent='';
 location.href='mailto:office@sunbeltcoolair.example?subject='+encodeURIComponent('Comfort visit request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nAddress: '+f.addr.value+'\n\n'+f.note.value)});
document.getElementById('bf').note.addEventListener('input',function(){this.dataset.dirty='1'});
})();
