(function(){
var $=function(i){return document.getElementById(i)};
/* name, boxes when light, full, packed */
var R=[['Kitchen',[20,40,70]],['Living room',[12,25,45]],['Dining room',[8,16,28]],['Main bedroom',[12,25,40]],['Other bedrooms',[10,20,35]],['Garage or basement',[20,50,100]],['Attic or storage',[15,40,80]]];
var LV=['Light','Full','Packed'];
var CAP=[110,190,300],KP=[.3,.5,.75],NH=['1 bedroom apartment','2 bedroom apartment','small house'],KPN=['a little','about half','most of it'];
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function r10(n){return Math.round(n/10)*10}
var host=$('rooms');
R.forEach(function(r,i){
 var d=document.createElement('div');d.className='room';
 var h='<b>'+r[0]+'</b><fieldset class="chips"><legend class="sr" style="position:absolute;left:-999px">'+r[0]+' fullness</legend>';
 LV.forEach(function(l,j){h+='<label><input type="radio" name="rm'+i+'" value="'+j+'"'+(j===(i>4?0:1)?' checked':'')+'><span>'+l+'</span></label>'});
 d.innerHTML=h+'</fieldset>';host.appendChild(d);
});
var dirty=false;
function calc(){
 var total=0,desc=[];
 R.forEach(function(r,i){var v=+document.querySelector('input[name="rm'+i+'"]:checked').value;total+=r[1][v];desc.push(r[0].toLowerCase()+' '+LV[v].toLowerCase())});
 var nh=+document.querySelector('input[name="nh"]:checked').value,kp=+document.querySelector('input[name="kp"]:checked').value;
 var want=Math.round(total*KP[kp]),keep=Math.min(want,CAP[nh]),go=total-keep;
 var visits=Math.ceil(total/45),sortH=visits*3,sort$=sortH*70;
 var moveH=Math.max(3,Math.ceil(keep/16)+1),move$=moveH*210,don=go>0?140:0,mat=Math.round(keep*1.4/10)*10;
 var tot=sort$+move$+don+mat,lo=r10(tot*.93),hi=r10(tot*1.07);
 var weeks=Math.max(4,Math.ceil(visits/2)+3);
 $('r-tot').textContent=money(lo)+' to '+money(hi);
 $('r-sub').textContent='Sorting, donation pickup and move day for '+total+' boxes of belongings';
 $('b-keep').style.width=(keep/total*100)+'%';$('b-go').style.width=(go/total*100)+'%';
 $('n-keep').textContent=keep;$('n-go').textContent=go;
 $('fit').textContent=want>CAP[nh]?'You would like to keep about '+want+' boxes. A '+NH[nh]+' holds about '+CAP[nh]+', so we will choose together what stays.':'Fits the '+NH[nh]+' with room to spare.';
 var rows=[['Sorting, '+visits+(visits===1?' visit':' visits')+' of 3 hours',money(sort$)],['Move day, crew of three, '+moveH+' hours',money(move$)]];
 if(don)rows.push(['Donation pickup',money(don)]);
 rows.push(['Packing materials, at cost',money(mat)]);
 $('brk').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>'}).join('');
 $('stages').innerHTML='<li><b>Start</b>'+weeks+' weeks before move-out</li><li><b>Sorting</b>'+visits+(visits===1?' visit':' visits')+', one room each</li><li><b>Move day</b>'+moveH+' hours with three movers</li><li><b>Day after</b>Unpacking and pictures</li>';
 if(!dirty)$('bf').note.value='Downsizing from a home with '+desc.join(', ')+' (about '+total+' boxes). New home: '+NH[nh]+'. Keep '+KPN[kp]+'. Estimate shown: '+visits+' sorting '+(visits===1?'visit':'visits')+', '+moveH+' move-day hours, '+money(lo)+' to '+money(hi)+'.';
}
$('ctl').addEventListener('change',calc);
$('bf').note.addEventListener('input',function(){dirty=true});
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so a coordinator can call you.';return}
 er.textContent='';
 location.href='mailto:ops@larkspurmoves.example?subject='+encodeURIComponent('Walk-through request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nMove-out date: '+f.date.value+'\nHome ZIP: '+f.zip.value+'\n\n'+f.note.value)});
calc();
(function(){
 try{
  var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),o={};
  p.forEach(function(x){o[x.type]=x.value});
  var h=+o.hour%24,wd=o.weekday,open,close;
  if(wd==='Sun'){open=false}else if(wd==='Sat'){open=h>=9&&h<13;close='1 pm'}else{open=h>=8&&h<17;close='5 pm'}
  $('open').textContent=(open?'Open now, until '+close+' Pacific time. ':'Closed now. ')+'Mon to Fri 8 am to 5 pm, Sat 9 am to 1 pm.';
 }catch(e){}
})();
})();
