(function(){
// panel: id, name, kind, svg path
var PA=[
['fb','Front bumper','bumper','M52 48Q110 8 168 48L168 66L52 66Z'],
['hood','Hood','hood','M56 70H164L158 150H62Z'],
['roof','Roof','roof','M70 192H150V282H70Z'],
['trunk','Trunk lid','trunk','M62 322H158L164 392H56Z'],
['rb','Rear bumper','bumper','M52 396H168L168 414Q110 440 52 414Z'],
['lf','Left front fender','fender','M22 78L52 74L58 152L24 152Z'],
['rf','Right front fender','fender','M198 78L168 74L162 152L196 152Z'],
['ld','Left doors','door','M20 158H64V290H20Z'],
['rd','Right doors','door','M200 158H156V290H200Z'],
['lq','Left rear quarter','quarter','M22 294H64L58 390L26 380Z'],
['rq','Right rear quarter','quarter','M198 294H156L162 390L194 380Z']];
// [scratch/paint, dent repair, replace] low-high, days
var PR={bumper:[[180,380],[420,780],[780,1250]],hood:[[220,460],[520,980],[1050,1700]],roof:[[260,520],[640,1200],[1400,2300]],trunk:[[210,430],[480,900],[950,1500]],fender:[[190,400],[450,860],[880,1400]],door:[[230,480],[540,1000],[1000,1650]],quarter:[[260,520],[620,1180],[1300,2200]]};
var LV=['Scratch or scuff','Dent','Crushed or cracked'],DY=[0.5,1,2];
var sel={},cv=document.getElementById('cv'),NS='http://www.w3.org/2000/svg';
function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
cv.appendChild(el('path',{d:'M40 60Q40 8 110 8T180 60L196 76V380L180 414Q110 448 40 414L24 380V76Z',fill:'#fff',stroke:'#0F1720','stroke-width':3}));
[[4,92],[4,300],[204,92],[204,300]].forEach(function(p){cv.appendChild(el('rect',{x:p[0],y:p[1],width:12,height:46,rx:4,fill:'#0F1720'}))});
[['M62 154H158L150 188H70Z'],['M70 286H150L158 318H62Z']].forEach(function(p){cv.appendChild(el('path',{d:p[0],fill:'#8FA3B5',stroke:'#0F1720','stroke-width':2}))});
PA.forEach(function(p){
 var g=el('path',{d:p[3],class:'pn',tabindex:0,role:'checkbox','aria-checked':'false','aria-label':p[1],'data-id':p[0]});
 function tog(){var i=p[0];if(sel[i]===undefined)sel[i]=1;else delete sel[i];g.setAttribute('aria-checked',sel[i]!==undefined);g.classList.toggle('on',sel[i]!==undefined);upd()}
 g.addEventListener('click',tog);g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}});
 var t=el('title',{});t.textContent=p[1];g.appendChild(t);cv.appendChild(g)});
var pl=document.getElementById('pl'),usd=function(n){return '$'+Math.round(n/10)*10};
function money(n){return '$'+n.toLocaleString('en-US')}
function upd(){
 var ids=Object.keys(sel),mult=+document.getElementById('paint').value,lo=0,hi=0,d=0;
 if(!ids.length){pl.innerHTML='<li class="none">No panels chosen yet.</li>'}else{
  pl.innerHTML='';PA.forEach(function(p){if(sel[p[0]]===undefined)return;
   var li=document.createElement('li'),s=document.createElement('select');s.setAttribute('aria-label',p[1]+' damage');
   LV.forEach(function(l,i){var o=document.createElement('option');o.value=i;o.textContent=l;if(i===sel[p[0]])o.selected=true;s.appendChild(o)});
   s.onchange=function(){sel[p[0]]=+s.value;upd2()};
   var n=document.createElement('span');n.textContent=p[1];li.appendChild(n);li.appendChild(s);pl.appendChild(li)})}
 upd2();
}
function upd2(){
 var mult=+document.getElementById('paint').value,lo=0,hi=0,d=0,ids=Object.keys(sel);
 PA.forEach(function(p){var v=sel[p[0]];if(v===undefined)return;var r=PR[p[2]][v];lo+=r[0];hi+=r[1];d+=DY[v]});
 lo=Math.round(lo*mult/10)*10;hi=Math.round(hi*mult/10)*10;
 var sr=document.getElementById('sr'),sd=document.getElementById('sd'),adv=document.getElementById('adv'),ded=+document.getElementById('ded').value;
 if(!ids.length){sr.textContent='$0';sd.textContent='Choose a panel';adv.textContent='';return}
 sr.textContent=money(lo)+' to '+money(hi);
 var days=Math.max(2,Math.ceil(1+d+1)),dh=days+Math.ceil(d/2);
 sd.textContent=days+' to '+dh+' working days in the shop (includes paint curing)';
 adv.textContent=hi<=ded?'The top of this range is below your deductible, so paying yourself is likely cheaper than a claim.':lo>=ded?'The whole range is above your deductible. Filing a claim is worth considering. We deal with all insurers.':'The range straddles your deductible. After the inspection we can tell you which side it lands on.';
}
document.getElementById('paint').onchange=upd2;document.getElementById('ded').onchange=upd2;
document.getElementById('bf').note.addEventListener('input',function(){this.dataset.dirty='1'});
document.getElementById('bk').onclick=function(){var f=document.getElementById('bf'),t=PA.filter(function(p){return sel[p[0]]!==undefined}).map(function(p){return p[1]+' ('+LV[sel[p[0]]].toLowerCase()+')'});
 if(!f.note.dataset.dirty)f.note.value=t.length?'Damage: '+t.join(', ')+'. Range shown: '+document.getElementById('sr').textContent+'. Paint: '+document.getElementById('paint').selectedOptions[0].text+'.':'';
 document.getElementById('book').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.name.focus({preventScroll:true})},500)};
var P=[['Scratch and scuff repair, one panel','$180 to $380','1 day'],['Dent repair without paint, per panel','$120 to $320','half day'],['Bumper repair and respray','$420 to $780','2 days'],['Panel replacement and paint','$880 to $1,700','3 days'],['Headlight restoration, pair','$99','1 hr'],['Windshield chip repair','$79','30 min'],['Full respray, standard colour','from $3,900','7 to 10 days'],['Paintless hail dent repair','quoted per car','2 to 5 days']];
document.getElementById('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
document.getElementById('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=document.getElementById('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so we can book the inspection.';return}er.textContent='';
 location.href='mailto:estimates@fenderlinecollision.example?subject='+encodeURIComponent('Inspection request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nCar: '+f.car.value+'\nInsurance: '+f.ins.value+'\n\n'+f.note.value)});
})();
