(function(){
var $=function(i){return document.getElementById(i)};
var money=function(n){return '$'+(Math.round(n/5)*5).toLocaleString('en-US')};
var tm=function(m){var h=Math.floor(m/60),mi=Math.round(m%60);return ((h+11)%12+1)+':'+(mi<10?'0':'')+mi+(h<12?' am':' pm')};
var CL=['#E8A71D','#1E1F22','#B58112','#4A4C52'];
function calc(){
 var br=+$('pr').value,ba=+$('ba').value,co=+$('co').value,ci=+$('ci').value,nn=+$('nn').value;
 $('o-n').textContent=nn;
 var T=[['Strip and make beds',Math.max(10,br*12+6)],['Bathrooms',ba*25],['Kitchen',25],['Floors',20+br*6],['Dust and wipe',18+br*3],['Trash and final walk',7]];
 if($('rst').checked)T.push(['Restock supplies',10]);
 if($('tub').checked)T.push(['Hot tub check',20]);
 if($('pet').checked)T.push(['Pet hair pass',18]);
 if($('pho').checked)T.push(['Photo report',8]);
 var win=ci-co-30;
 if(win<60){$('out').innerHTML='<p class="warn">The window between guests is under one and a half hours. Call us and we will plan it by hand.</p>';$('tl').innerHTML='';return}
 var total=T.reduce(function(t,x){return t+x[1]},0),crew=Math.max(1,Math.ceil(total/(win*0.92)));
 // greedy lanes
 var lanes=[];for(var i=0;i<crew;i++)lanes.push({t:0,s:[]});
 T.slice().sort(function(a,b){return b[1]-a[1]}).forEach(function(x){var l=lanes.reduce(function(a,b){return b.t<a.t?b:a});l.s.push(x);l.t+=x[1]});
 var labor=total/60*40,lin=$('lin').checked?(br+1)*9+ba*6:0,rst=$('rst').checked?12:0,sup=14;
 var one=labor+lin+rst+sup,lo=one*0.93,hi=one*1.07,disc=nn>=16?0.9:nn>=8?0.95:1;
 var mo=one*nn*disc;
 var h='<div class="pr"><span>Per turnover</span><b>'+money(lo)+' to '+money(hi)+'</b></div><dl class="sp"><div><dt>Crew</dt><dd>'+crew+(crew===1?' cleaner':' cleaners')+'</dd></div><div><dt>Work time</dt><dd>'+Math.round(total)+' minutes of cleaning</dd></div><div><dt>Done by</dt><dd>'+tm(co+Math.max.apply(null,lanes.map(function(l){return l.t}))+10)+', before check-in at '+tm(ci)+'</dd></div><div><dt>'+nn+' turnovers a month</dt><dd>'+money(mo*0.93)+' to '+money(mo*1.07)+(disc<1?' ('+Math.round((1-disc)*100)+' percent volume rate)':'')+'</dd></div></dl><p class="fine">Planning range. We confirm the price after seeing the property.</p>';
 $('out').innerHTML=h;
 var tl='<h3>Hour by hour, '+tm(co)+' to '+tm(ci)+'</h3><div class="lanes">';
 lanes.forEach(function(l,li){var at=0;tl+='<div class="lane"><b>Cleaner '+(li+1)+'</b><div class="trk" role="img" aria-label="Cleaner '+(li+1)+' timeline">'+l.s.map(function(x,k){var w=x[1]/(ci-co)*100;return '<span class="sg" style="width:'+w+'%;background:'+CL[k%2]+';color:'+(k%2?'#fff':'#1E1F22')+'" title="'+x[0]+', '+x[1]+' min"><em>'+x[0]+'</em></span>'}).join('')+'<span style="flex:1 1 0"></span><span class="bf" style="width:'+(30/(ci-co)*100)+'%"><em>Buffer</em></span></div><ul class="tx">'+l.s.map(function(x){return '<li>'+x[0]+' <i>'+x[1]+' min</i></li>'}).join('')+'</ul></div>'});
 $('tl').innerHTML=tl+'</div><p class="fine">The last 30 minutes before check-in are kept free as a buffer for anything that runs late.</p>';
 var f=$('bf');if(f.note.dataset.dirty)return;
 f.note.value=(br?br+' bedroom':'Studio')+', '+ba+' bath. Checkout '+tm(co)+', check-in '+tm(ci)+'. '+nn+' turnovers a month. Included: '+['linens','restock','photo report','hot tub','pet-friendly'].filter(function(n,i){return [$('lin'),$('rst'),$('pho'),$('tub'),$('pet')][i].checked}).join(', ')+'. Range shown: '+money(lo)+' to '+money(hi)+' per turnover, '+crew+(crew===1?' cleaner.':' cleaners.');
}
document.querySelectorAll('#ctl input,#ctl select').forEach(function(e){e.addEventListener('input',calc)});
$('bf').note.addEventListener('input',function(){this.dataset.dirty=1});calc();
var P=[['Turnover, studio or 1 bedroom','$75 to $115','1.5 to 2 hr'],['Turnover, 2 bedroom','$115 to $170','2.5 to 3 hr'],['Turnover, 3 bedroom','$160 to $240','3.5 to 4 hr'],['Linen service, per bed','$9 per bed set','included in the visit'],['Hot tub check and clean','$25','20 min'],['Photo report','included','every visit'],['Volume rate, 8 or more turnovers a month','5 percent off','monthly'],['Volume rate, 16 or more','10 percent off','monthly']];
$('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so we can call you back.';return}er.textContent='';
 location.href='mailto:ops@hostlyturnovers.example?subject='+encodeURIComponent('Turnover request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nProperty: '+f.addr.value+'\n\n'+f.note.value)});
})();
