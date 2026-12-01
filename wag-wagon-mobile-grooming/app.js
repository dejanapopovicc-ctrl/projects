(function(){
var BASE=[89,109,129,149],BMIN=[60,75,90,105],FULL=25,FMIN=30,COAT=[0,20,25],CMIN=[0,20,20];
var X={nl:["Nail grind",15,10],th:["Teeth brushing",10,5],er:["Ear cleaning",10,5],mt:["Dematting",30,20]};
var SZ=["small","medium","large","extra large"],CT=["short or smooth coat","double coat","curly or long coat"],SV=["bath and tidy","full groom"];
var $=function(i){return document.getElementById(i)};
var ctl=$("ctl"),note=document.querySelector("#bf textarea[name=note]"),dirty=false;
function v(n){return +ctl.querySelector("input[name="+n+"]:checked").value}
function m(x){return "$"+x}
function hm(n){var h=Math.floor(n/60),r=n%60;return (h?h+" h ":"")+(r?r+" min":"")}
function calc(){
 var sz=v("sz"),ct=v("ct"),sv=v("sv"),rows=[],tot=BASE[sz],min,wash,dry,style,ex=0,exn=[],segs;
 rows.push([(sv?"Bath and tidy, ":"Bath and tidy, ")+SZ[sz],BASE[sz]]);
 if(sv){rows.push(["Full groom, haircut",FULL]);tot+=FULL}
 if(COAT[ct]){rows.push([CT[ct]==="double coat"?"Double coat, de-shed rinse":"Curly or long coat, extra drying",COAT[ct]]);tot+=COAT[ct]}
 Object.keys(X).forEach(function(k){if($(k).checked){rows.push([X[k][0],X[k][1]]);tot+=X[k][1];ex+=X[k][2];exn.push(X[k][0].toLowerCase())}});
 wash=Math.round(BMIN[sz]*0.4/5)*5;dry=BMIN[sz]-wash+CMIN[ct];style=sv?FMIN:0;
 min=wash+dry+style+ex;
 segs=[["Wash and rinse",wash,"#1F5FA8"],["Dry and brush",dry,"#7FB2E5"],["Haircut and style",style,"#F7C948"],["Extras",ex,"#D9F0E6"]].filter(function(s){return s[1]>0});
 $("tbar").innerHTML=segs.map(function(s){return '<div style="flex:'+s[1]+';background:'+s[2]+'"></div>'}).join("");
 $("tkey").innerHTML=segs.map(function(s){return '<li><i style="background:'+s[2]+'"></i>'+s[0]+", "+s[1]+" min</li>"}).join("");
 $("brk").innerHTML=rows.map(function(r){return "<div><dt>"+r[0]+"</dt><dd>"+m(r[1])+"</dd></div>"}).join("")+'<div class="tot"><dt>Total at the curb</dt><dd>'+m(tot)+"</dd></div>";
 $("r-tot").textContent=m(tot);
 $("r-sub").textContent="About "+hm(min)+" at your curb, "+SZ[sz]+" dog, "+CT[ct]+", "+SV[sv]+".";
 if(note&&!dirty)note.value="Dog: "+SZ[sz]+", "+CT[ct]+".\nService: "+SV[sv]+".\nExtras: "+(exn.length?exn.join(", "):"none")+".\nEstimated: "+m(tot)+", about "+hm(min)+".";
}
ctl.addEventListener("input",calc);ctl.addEventListener("change",calc);
if(note)note.addEventListener("input",function(){dirty=true});
calc();
var bf=$("bf");
bf.addEventListener("submit",function(e){
 e.preventDefault();var er=$("err"),f=bf.elements;er.textContent="";
 if(!f.name.value.trim()){er.textContent="Add your name so we know who to call.";f.name.focus();return}
 if(f.phone.value.replace(/\D/g,"").length<10){er.textContent="Add a phone number with area code.";f.phone.focus();return}
 var b="Name: "+f.name.value+"\nPhone: "+f.phone.value+"\nDog: "+f.dog.value+"\nAddress: "+f.addr.value+"\n\n"+f.note.value;
 location.href="mailto:groom@wagwagon.example?subject="+encodeURIComponent("Grooming visit request")+"&body="+encodeURIComponent(b);
});
(function(){var el=$("open");if(!el||!window.Intl)return;try{var w,h,mi;new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"short",hour:"numeric",minute:"numeric",hour12:false}).formatToParts(new Date()).forEach(function(x){if(x.type==="weekday")w=x.value;if(x.type==="hour")h=+x.value%24;if(x.type==="minute")mi=+x.value});var x=h+mi/60,o=["Tue","Wed","Thu","Fri","Sat"].indexOf(w)>-1&&x>=8&&x<17;el.textContent=(o?"Open now. ":"Closed now. ")+el.textContent}catch(e){}})();
})();
