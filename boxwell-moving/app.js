(function(){
var $=function(i){return document.getElementById(i)};
var money=function(n){return '$'+(Math.round(n/5)*5).toLocaleString('en-US')};
var IT=[['box','Boxes, packed',3,40,0,150,5],['sofa','Sofas and armchairs',35,2,0,8,1],['bed','Beds with frames',45,2,0,6,1],['dres','Dressers and cabinets',25,3,0,10,1],['tab','Tables and desks',22,2,0,8,1],['app','Appliances',35,1,0,5,1]];
var HV=[['h-piano','piano',60,150],['h-safe','safe',30,120],['h-gym','gym machine',40,60]];
var TR=[[10,400],[15,800],[20,1100],[26,1600]];
var RATE={2:149,3:208,4:267};
var S={};IT.forEach(function(r){S[r[0]]=r[3]});
var pick=3,dirty=false;
var steps=$('steps');
IT.forEach(function(r){
 var d=document.createElement('div');d.className='stp';
 d.innerHTML='<span class="sl">'+r[1]+'</span><button type="button" aria-label="Fewer '+r[1].toLowerCase()+'" data-k="'+r[0]+'" data-d="-1">&minus;</button><output id="v-'+r[0]+'" aria-live="polite">'+r[3]+'</output><button type="button" aria-label="More '+r[1].toLowerCase()+'" data-k="'+r[0]+'" data-d="1">+</button>';
 steps.appendChild(d);
});
steps.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.k,r=IT.filter(function(x){return x[0]===k})[0];S[k]=Math.max(r[4],Math.min(r[5],S[k]+(+b.dataset.d)*r[6]));$('v-'+k).textContent=S[k];calc()});
function truck(fill,label){
 var s='<line x1="0" y1="252" x2="640" y2="252" stroke="#26211C" stroke-width="2"/>';
 s+='<rect x="14" y="22" width="424" height="190" rx="6" fill="#FBF6EC" stroke="#26211C" stroke-width="3"/>';
 s+='<path d="M448 70h92l50 54v88h-142z" fill="#3E5866" stroke="#26211C" stroke-width="3" stroke-linejoin="round"/><path d="M468 84h66l32 36h-98z" fill="#F5EEE1" stroke="#26211C" stroke-width="2"/>';
 s+='<rect x="448" y="206" width="142" height="14" fill="#26211C"/>';
 var n=Math.round(fill*50),c,r,k=0;
 for(c=9;c>=0;c--)for(r=4;r>=0;r--){if(k>=n)break;var x=24+c*40.2,y=30+r*35,sh=['#D9BC92','#CFAE80','#E2C9A2'][(c+r)%3];
  s+='<g><rect x="'+x+'" y="'+y+'" width="38" height="33" rx="2" fill="'+sh+'" stroke="#26211C" stroke-width="1.5"/><rect x="'+(x+16)+'" y="'+y+'" width="6" height="33" fill="#B03A22" opacity=".85"/></g>';k++}
 [[90,236],[350,236],[520,236]].forEach(function(w){s+='<circle cx="'+w[0]+'" cy="'+w[1]+'" r="26" fill="#26211C"/><circle cx="'+w[0]+'" cy="'+w[1]+'" r="10" fill="#D9BC92"/>'});
 $('truck').innerHTML=s;$('truck-cap').textContent=label;
}
function calc(){
 var cf=0,i,heavy=0,fees=0,hc=[];
 IT.forEach(function(r){cf+=S[r[0]]*r[2]});
 HV.forEach(function(h){if($(h[0]).checked){cf+=h[2];fees+=h[3];heavy++;hc.push(h[1])}});
 cf=Math.max(cf,120);
 var t=TR.filter(function(x){return x[1]>=cf})[0],trips=1;if(!t){t=TR[3];trips=Math.ceil(cf/1600)}
 var fill=Math.min(1,cf/t[1]);
 var sp=+$('sp').value,sd=+$('sd').value,mi=+$('mi').value;$('o-mi').textContent=mi+(mi===1?' mile':' miles');
 var pm=+document.querySelector('input[name=pk]:checked').value;
 var base=cf/90,st=base*(sp+sd)*0.12,hv=heavy*0.8,pkh=[0,1.5,S.box*0.12+3][pm];
 var drive=mi/22+0.25;
 var res={},best=null,fast=null;
 [2,3,4].forEach(function(m){
  var h=(base+st+hv+pkh)/m+drive,hl=Math.max(3,Math.ceil(h*2)/2),hh=Math.max(3.5,hl+(hl>=6?1:0.5));
  var lo=hl*RATE[m]+mi*1.6+fees,hi=hh*RATE[m]+mi*1.6+fees;
  res[m]={h:h,hl:hl,hh:hh,lo:lo,hi:hi,mid:(lo+hi)/2};
  if(!best||res[m].mid<res[best].mid)best=m;if(!fast||hl<res[fast].hl||(hl===res[fast].hl&&m>fast))fast=m;
 });
 if(!res[pick])pick=best;
 truck(fill,t[0]+' ft truck, '+Math.round(fill*100)+' percent full'+(trips>1?', about '+trips+' trips':''));
 $('sum').innerHTML='About <b>'+Math.round(cf/10)*10+' cubic feet</b>. Truck: <b>'+t[0]+' ft</b>, '+Math.round(fill*100)+' percent full'+(trips>1?' ('+trips+' trips)':'')+'.';
 var cr='';
 [2,3,4].forEach(function(m){var r=res[m],tags=[];if(m===best)tags.push('Lowest price');if(m===fast)tags.push('Fastest');
  cr+='<label class="crew"><input type="radio" name="cr" value="'+m+'"'+(m===pick?' checked':'')+'><span><b>'+m+' movers</b><i>'+r.hl+' to '+r.hh+' hours</i><strong>'+money(r.lo)+' to '+money(r.hi)+'</strong><em>'+(tags.join(', ')||'&nbsp;')+'</em></span></label>'});
 $('crews').innerHTML=cr;
 var r=res[pick],w=(base+st+hv)/pick/2,pkk=pkh/pick,tot=pkk+2*w+drive,seg=[['Packing',pkk],['Loading',w],['Driving',drive],['Unloading',w]].filter(function(x){return x[1]>0.05});
 var cols=['#3E5866','#B03A22','#26211C','#8A6A3B'];
 $('daybar').innerHTML='<h3>Move day with '+pick+' movers, about '+r.hl+' to '+r.hh+' hours'+(tot<3?' (3 hour minimum)':'')+'</h3><div class="bar2" role="img" aria-label="Time split between packing, loading, driving and unloading">'+seg.map(function(x,i){return '<span style="width:'+(x[1]/tot*100)+'%;background:'+cols[['Packing','Loading','Driving','Unloading'].indexOf(x[0])]+'"></span>'}).join('')+'</div><ul class="lg">'+seg.map(function(x){return '<li>'+x[0]+' <i>'+Math.round(x[1]*60)+' min</i></li>'}).join('')+'</ul>';
 var ds={0:'ground floor or elevator',1:'1 flight',2:'2 flights',3:'3 flights or more'};
 var f=$('bf');if(!dirty)f.note.value='Move of about '+Math.round(cf/10)*10+' cubic feet: '+S.box+(S.box==1?' box, ':' boxes, ')+S.sofa+(S.sofa==1?' sofa or chair, ':' sofas or chairs, ')+S.bed+(S.bed==1?' bed, ':' beds, ')+S.dres+(S.dres==1?' dresser, ':' dressers, ')+S.tab+(S.tab==1?' table or desk, ':' tables or desks, ')+S.app+(S.app==1?' appliance':' appliances')+(hc.length?', plus '+hc.join(', '):'')+'. Truck '+t[0]+' ft. Pickup: '+ds[sp]+'. Drop-off: '+ds[sd]+'. '+mi+' miles. Packing: '+['I pack everything','pack fragile items','pack it all'][pm]+'. Crew shown: '+pick+' movers, '+r.hl+' to '+r.hh+' hours, '+money(r.lo)+' to '+money(r.hi)+'.';
}
$('ctl').addEventListener('input',function(){calc()});
$('crews').addEventListener('change',function(e){if(e.target.name==='cr'){pick=+e.target.value;calc()}});
$('bf').note.addEventListener('input',function(){dirty=true});
$('go').addEventListener('click',function(){var n=$('bf').note;if(!dirty)calc()});
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so the dispatcher can call you.';return}er.textContent='';
 location.href='mailto:ops@boxwellmoving.example?subject='+encodeURIComponent('Move request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nDate: '+f.date.value+'\nPickup ZIP: '+f.zip.value+'\n\n'+f.note.value)});
function open(){var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),d,h;p.forEach(function(x){if(x.type==='weekday')d=x.value;if(x.type==='hour')h=+x.value%24});
 var sun=d==='Sun',o=sun?8:7,c=sun?17:19,on=h>=o&&h<c;$('open').innerHTML=on?'Open now. Dispatch answers until '+(c>12?c-12:c)+' pm.':'Closed now. We open at '+o+' am.'}
open();calc();
})();
