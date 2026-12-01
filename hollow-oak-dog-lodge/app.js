(function(){
var RATE=[54,62,72],SECOND=40,HOL=0.25,LONG=0.10,LONGAFTER=14,WALK=18,BATH=38,MED=10,MAXN=60;
var SZ=["under 25 lb","25 to 60 lb","over 60 lb"];
var $=function(i){return document.getElementById(i)};
var ci=$("ci"),co=$("co"),ctl=$("ctl"),note=document.querySelector("#bf textarea[name=note]"),dirty=false;
function pad(n){return n<10?"0"+n:""+n}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parse(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function addD(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);return x}
function money(v){var r=Math.round(v*100)/100;return "$"+(r%1===0?r.toFixed(0):r.toFixed(2))}
function holiday(d){var m=d.getMonth()+1,day=d.getDate();
 if(m===11&&day>=22&&day<=30)return true;
 if(m===12&&day>=20)return true;
 if(m===1&&day<=2)return true;
 if(m===7&&day>=2&&day<=4)return true;
 return false}
var MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function lab(d){return DN[d.getDay()]+" "+MN[d.getMonth()]+" "+d.getDate()}
var t=new Date();t=addD(new Date(t.getFullYear(),t.getMonth(),t.getDate()),14);
while(t.getDay()!==5)t=addD(t,1);
ci.value=iso(t);co.value=iso(addD(t,3));ci.min=iso(new Date());
function val(n){var r=ctl.querySelector("input[name="+n+"]:checked");return +r.value}
function calc(){
 var a=parse(ci.value),b=parse(co.value),strip=$("strip"),brk=$("brk");
 var n=Math.round((b-a)/86400000);
 strip.innerHTML="";brk.innerHTML="";
 if(!ci.value||!co.value||isNaN(n)||n<1){$("r-tot").textContent="$0";$("r-sub").textContent="Pick a check-out date after check-in.";return}
 if(n>MAXN){$("r-tot").textContent="Call us";$("r-sub").textContent="Stays over "+MAXN+" nights are priced by phone: 828 555 0119.";return}
 var sz=val("sz"),dg=val("dg"),base=RATE[sz],reg=0,hol=0,lng=0,regAmt=0,holAmt=0,disc=0,total=0,i,d,p,cls,html="";
 for(i=0;i<n;i++){
  d=addD(a,i);var h=holiday(d),l=i>=LONGAFTER;
  p=base*(h?1+HOL:1);
  if(l){disc+=p*LONG;p=p*(1-LONG);lng++}
  if(h){hol++;holAmt+=base*(1+HOL)}else{reg++;regAmt+=base}
  cls=l?"n2":(h?"n1":"");
  html+='<div class="'+cls+'"><b>'+d.getDate()+'</b>'+MN[d.getMonth()]+'<br>'+money(p)+'</div>';
 }
 html+='<div class="dep"><b>'+b.getDate()+'</b>'+MN[b.getMonth()]+'<br>home</div>';
 strip.innerHTML=html;
 var rows=[];
 if(reg)rows.push([reg+" regular night"+(reg>1?"s":"")+" at "+money(base),regAmt]);
 if(hol)rows.push([hol+" holiday night"+(hol>1?"s":"")+" at "+money(base*(1+HOL)),holAmt]);
 if(lng)rows.push(["Long-stay discount, "+lng+" night"+(lng>1?"s":"")+", 10% off",-disc]);
 total=regAmt+holAmt-disc;
 if(dg===2){rows.push(["Second dog, "+n+" night"+(n>1?"s":"")+" at "+money(SECOND),SECOND*n]);total+=SECOND*n}
 var ex=[];
 if($("wk").checked){rows.push(["Evening trail walk, "+n+" at "+money(WALK),WALK*n]);total+=WALK*n;ex.push("trail walks")}
 if($("bt").checked){rows.push(["Bath on the last day",BATH]);total+=BATH;ex.push("bath")}
 if($("md").checked){rows.push(["Medication, "+n+" at "+money(MED),MED*n]);total+=MED*n;ex.push("medication")}
 rows.forEach(function(r){brk.insertAdjacentHTML("beforeend","<div><dt>"+r[0]+"</dt><dd>"+(r[1]<0?"-":"")+money(Math.abs(r[1]))+"</dd></div>")});
 brk.insertAdjacentHTML("beforeend",'<div class="tot"><dt>Estimated total</dt><dd>'+money(total)+"</dd></div>");
 $("r-tot").textContent=money(total);
 $("r-sub").textContent=n+" night"+(n>1?"s":"")+", "+lab(a)+" to "+lab(b)+", "+(dg===2?"two dogs":"one dog")+", "+SZ[sz]+(hol?", "+hol+" holiday":"")+".";
 if(note&&!dirty){note.value="Stay: "+lab(a)+" to "+lab(b)+", "+n+" night"+(n>1?"s":"")+".\nDog: "+SZ[sz]+", "+(dg===2?"two dogs in one suite":"one dog")+".\nExtras: "+(ex.length?ex.join(", "):"none")+".\nEstimated total: "+money(total)+".";}
}
ctl.addEventListener("input",calc);ctl.addEventListener("change",calc);
if(note)note.addEventListener("input",function(){dirty=true});
calc();
var bf=$("bf");
bf.addEventListener("submit",function(e){
 e.preventDefault();var er=$("err");er.textContent="";
 var f=bf.elements;
 if(!f.name.value.trim()){er.textContent="Add your name so we know who to call.";f.name.focus();return}
 if(f.phone.value.replace(/\D/g,"").length<10){er.textContent="Add a phone number with area code.";f.phone.focus();return}
 var body="Name: "+f.name.value+"\nPhone: "+f.phone.value+"\nDog: "+f.dog.value+"\nVisit day: "+f.date.value+"\n\n"+f.note.value;
 location.href="mailto:stay@hollowoak.example?subject="+encodeURIComponent("Meet and greet request")+"&body="+encodeURIComponent(body);
});
function openNow(){
 var el=$("open");if(!el||!window.Intl)return;
 try{
  var p=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",weekday:"short",hour:"numeric",minute:"numeric",hour12:false}).formatToParts(new Date()),w,h,m;
  p.forEach(function(x){if(x.type==="weekday")w=x.value;if(x.type==="hour")h=+x.value%24;if(x.type==="minute")m=+x.value});
  var x=h+m/60,open=w==="Sun"?(x>=16&&x<18):(x>=7&&x<19);
  el.textContent=(open?"Open now. ":"Closed now. ")+el.textContent;
 }catch(e){}
}
openNow();
})();
