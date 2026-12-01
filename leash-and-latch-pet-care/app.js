(function(){
var B={15:18,30:24,60:38},E={15:6,30:8,60:12},WE=4,N=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],ORD=[1,2,3,4,5,6,0];
var $=function(i){return document.getElementById(i)},ctl=$("ctl"),note=document.querySelector("#bf textarea[name=note]"),dirty=false;
function m(x){var r=Math.round(x*100)/100;return "$"+(r%1===0?r.toFixed(0):r.toFixed(2))}
function dogs(){return +ctl.querySelector("input[name=dg]:checked").value}
function calc(){
 var dg=dogs(),cnt={15:0,30:0,60:0},we=0,n=0,mins=0,rows=[],sub=0,i,len,plan=[],disc=0,wk,mo;
 for(i=0;i<7;i++){var s=$("d"+i),len=+s.value;document.querySelector('.day[data-d="'+i+'"] .blk').setAttribute("data-m",len);}
 ORD.forEach(function(d){var len=+$("d"+d).value;if(len){cnt[len]++;n++;mins+=len;if(d===0||d===6)we++;plan.push(N[d]+" "+len+" min")}});
 [15,30,60].forEach(function(l){if(cnt[l]){var p=B[l]+(dg-1)*E[l];rows.push([cnt[l]+" walk"+(cnt[l]>1?"s":"")+" of "+l+" min, "+dg+" dog"+(dg>1?"s":"")+" at "+m(p),cnt[l]*p]);sub+=cnt[l]*p}});
 if(we){rows.push(["Weekend walks, "+we+" at +"+m(WE),we*WE]);sub+=we*WE}
 var pc=n>=5?10:(n>=3?5:0);
 if(pc){disc=sub*pc/100;rows.push(["Weekly plan discount, "+pc+"%",-disc])}
 wk=sub-disc;mo=wk*52/12;
 $("brk").innerHTML=rows.map(function(r){return "<div><dt>"+r[0]+"</dt><dd>"+(r[1]<0?"-":"")+m(Math.abs(r[1]))+"</dd></div>"}).join("");
 $("r-wk").textContent=m(wk);$("r-mo").textContent=m(mo);
 $("r-sub").textContent=n?n+" walk"+(n>1?"s":"")+" a week, "+mins+" minutes, "+m(wk/n)+" average a walk.":"Pick a length for at least one day.";
 if(note&&!dirty)note.value=n?"Dogs: "+dg+".\nPlan: "+plan.join(", ")+".\nEstimate: "+m(wk)+" a week, about "+m(mo)+" a month.":"Dogs: "+dg+".\nPlan: not chosen yet.";
}
for(var i=0;i<7;i++)$("d"+i).addEventListener("change",calc);
ctl.addEventListener("change",calc);
Array.prototype.forEach.call(ctl.querySelectorAll(".pre button"),function(b){b.addEventListener("click",function(){var p=b.getAttribute("data-p").split(",");
 // data-p is Mon..Sun
 ORD.forEach(function(d,k){$("d"+d).value=p[k]});calc()})});
$("d1").value="30";$("d2").value="30";$("d3").value="30";$("d4").value="30";$("d5").value="30";
calc();
if(note)note.addEventListener("input",function(){dirty=true});
var bf=$("bf");
bf.addEventListener("submit",function(e){
 e.preventDefault();var er=$("err"),f=bf.elements;er.textContent="";
 if(!f.name.value.trim()){er.textContent="Add your name so we know who to call.";f.name.focus();return}
 if(f.phone.value.replace(/\D/g,"").length<10){er.textContent="Add a phone number with area code.";f.phone.focus();return}
 var b="Name: "+f.name.value+"\nPhone: "+f.phone.value+"\nDog: "+f.dog.value+"\nNeighborhood: "+f.area.value+"\n\n"+f.note.value;
 location.href="mailto:walk@leashandlatch.example?subject="+encodeURIComponent("Meet and greet request")+"&body="+encodeURIComponent(b);
});
(function(){var el=$("open");if(!el||!window.Intl)return;try{var w,h,mi;new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"short",hour:"numeric",minute:"numeric",hour12:false}).formatToParts(new Date()).forEach(function(x){if(x.type==="weekday")w=x.value;if(x.type==="hour")h=+x.value%24;if(x.type==="minute")mi=+x.value});var x=h+mi/60,o=(["Mon","Tue","Wed","Thu","Fri"].indexOf(w)>-1&&x>=8&&x<18)||(w==="Sat"&&x>=9&&x<13);el.textContent=(o?"Open now. ":"Closed now. ")+el.textContent}catch(e){}})();
})();
