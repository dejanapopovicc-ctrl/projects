(function(){
var $=function(i){return document.getElementById(i)};
var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MI=['J','F','M','A','M','J','J','A','S','O','N','D'];
/* months are 0-based. Bloom months follow Xerces Society, Desert Museum and University of Arizona guides */
var P=[
 {id:'pp',n:"Parry's penstemon",l:'Penstemon parryi',h:'3 to 4 ft',m:[2,3,4],c:'#D6457F',p:14},
 {id:'fp',n:'Firecracker penstemon',l:'Penstemon eatonii',h:'2 to 3 ft',m:[1,2,3,4,5],c:'#D1352B',p:14},
 {id:'fd',n:'Pink fairy duster',l:'Calliandra eriophylla',h:'2 to 3 ft',m:[1,2],c:'#E58AA8',p:32},
 {id:'bb',n:'Brittlebush',l:'Encelia farinosa',h:'3 ft',m:[1,2,3,4],c:'#E3B21B',p:22},
 {id:'dm',n:'Desert marigold',l:'Baileya multiradiata',h:'1 to 2 ft',m:[2,3,4,5,6,7,8,9],c:'#F0D24A',p:12},
 {id:'gm',n:'Desert globemallow',l:'Sphaeralcea ambigua',h:'2 to 3 ft',m:[2,3,4,5],c:'#E8803A',p:14},
 {id:'ch',n:'Chuparosa',l:'Justicia californica',h:'4 to 5 ft',m:[2,3,4],c:'#A32A2A',p:34},
 {id:'gp',n:'Mexican gold poppy',l:'Eschscholzia mexicana',h:'6 to 12 in',m:[1,2,3],c:'#F29D1F',p:9},
 {id:'ep',n:'Mexican evening primrose',l:'Oenothera speciosa',h:'1 ft',m:[1,2,3,4,5,6],c:'#F4B6C8',p:12},
 {id:'ht',n:'Hummingbird trumpet',l:'Epilobium canum',h:'1 to 2 ft',m:[7,8,9],c:'#E4572E',p:16},
 {id:'ds',n:'Desert spoon',l:'Dasylirion wheeleri',h:'4 ft',m:[],c:'#8FAE9C',p:65,note:'Foliage all year'},
 {id:'pv',n:'Blue palo verde',l:'Parkinsonia florida',h:'20 to 25 ft',m:[2,3,4],c:'#D8C33A',p:180,tree:true}
];
var FILL=14,INSTALL=12,LABOR=8,TREE_LABOR=120,MAXP=8;
var DEF={pp:1,fd:1,dm:1,ht:1,ds:1};
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function r50(x){return Math.round(x/50)*50}
function fmt(n){return n.toLocaleString('en-US')}
function range(m){if(!m.length)return 'foliage all year';var s=MO[m[0]],e=MO[m[m.length-1]];return s===e?'blooms '+s:'blooms '+s+' to '+e}
var tg=$('tg');
tg.innerHTML=P.map(function(p){return '<label class="pl" style="--col:'+p.c+'"><input type="checkbox" value="'+p.id+'"'+(DEF[p.id]?' checked':'')+'><span class="c"><b>'+p.n+'</b><i>'+p.l+'</i><small>'+p.h+', '+range(p.m)+'<br>'+money(p.p)+(p.tree?' for a 15 gallon tree':' a plant')+'</small><em></em></span></label>'}).join('');
var cal=$('cal'),dirty=false;
function cell(cls,col,t){var c=document.createElement('span');c.className='c'+(cls?' '+cls:'');if(col)c.style.setProperty('--col',col);c.setAttribute('role','cell');c.title=t;return c}
function row(label,cells,head){var r=document.createElement('div');r.className='row'+(head?' head':'');r.setAttribute('role','row');var l=document.createElement('span');l.className='lab';l.textContent=label;r.appendChild(l);cells.forEach(function(c){r.appendChild(c)});return r}
function calc(){
 var a=+$('a').value;$('o-a').textContent=fmt(a)+' sq ft';
 var boxes=[].slice.call(tg.querySelectorAll('input'));
 var sel=boxes.filter(function(b){return b.checked}).map(function(b){return P.filter(function(p){return p.id===b.value})[0]});
 var fillSel=sel.filter(function(p){return !p.tree}),tree=sel.filter(function(p){return p.tree})[0];
 boxes.forEach(function(b){var p=P.filter(function(x){return x.id===b.value})[0];b.disabled=!b.checked&&!p.tree&&fillSel.length>=MAXP});
 cal.innerHTML='';
 var head=[];MI.forEach(function(m,i){var h=document.createElement('span');h.className='m';h.textContent=m;h.title=MO[i];head.push(h)});
 cal.appendChild(row('',head,true));
 var count=[0,0,0,0,0,0,0,0,0,0,0,0];
 sel.forEach(function(p){
  var cs=[];for(var m=0;m<12;m++){var on=p.m.indexOf(m)>-1;if(on)count[m]++;cs.push(cell(on?'on':'',p.c,MO[m]+(on?': '+p.n+' in bloom':'')))}
  cal.appendChild(row(p.n+(p.m.length?'':' (foliage)'),cs));
 });
 var ns=count.map(function(n,i){var s=document.createElement('span');s.className='n'+(n===0?' z':n>=2?' y':'');s.textContent=n;s.title=MO[i]+': '+n+' in bloom';return s});
 if(sel.length)cal.appendChild(row('In bloom',ns));
 var none=[];count.forEach(function(n,i){if(!n)none.push(MO[i])});
 $('gap').textContent=!sel.length?'Pick a plant to see its months.':none.length===0?'Something is in bloom in all twelve months.':'Flowers in '+(12-none.length)+' of 12 months. No bloom in '+none.join(', ')+'.';
 var n=fillSel.length?Math.round(a/FILL):0,rows=[],list=sel.map(function(p){return p.n});
 var inst=a*INSTALL,total=inst,plants=0,per=fillSel.length?Math.floor(n/fillSel.length):0,rem=fillSel.length?n-per*fillSel.length:0;
 rows.push(['Sod removal, soil prep, drip and rock, '+fmt(a)+' sq ft at '+money(INSTALL),money(inst)]);
 fillSel.forEach(function(p,i){var c=per+(i<rem?1:0);var cost=c*(p.p+LABOR);plants+=c;total+=cost;rows.push([c+' '+p.n+' at '+money(p.p+LABOR)+' planted',money(cost)])});
 var tc=0;if(tree){tc=Math.max(1,Math.round(a/400));var tcost=tc*(tree.p+TREE_LABOR);total+=tcost;rows.push([tc+' '+tree.n+' at '+money(tree.p+TREE_LABOR)+' planted',money(tcost)])}
 var lo=r50(total*.92),hi=r50(total*1.12),days=Math.ceil(a/250)+1+(tree?1:0);
 $('r-tot').textContent=money(lo)+' to '+money(hi);
 $('r-sub').textContent='About '+days+' working days on site. '+(plants+tc)+' plants in '+fmt(a)+' sq ft.';
 $('brk').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>'}).join('')+'<div><dt>Midpoint before the yard walk</dt><dd>'+money(total)+'</dd></div>';
 var gal=Math.round(plants*1.5+tc*4),lawn=Math.round(a*0.623);
 $('water').textContent=(plants+tc)?'Once established, about '+fmt(gal)+' gallons a week on drip. The same area in lawn at one inch of water a week takes about '+fmt(lawn)+' gallons.':'';
 if(!dirty)$('bf').note.value='Garden bed of about '+fmt(a)+' sq ft. Plants: '+(list.length?list.join(', '):'none chosen yet')+'. '+(sel.length?(none.length?'No bloom in '+none.join(', ')+'. ':'Bloom in every month. ')+'Estimate shown: '+money(lo)+' to '+money(hi)+', about '+days+' working days.':'');
}
$('ctl').addEventListener('input',calc);
$('bf').note.addEventListener('input',function(){dirty=true});
$('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so a designer can call you.';return}
 er.textContent='';
 location.href='mailto:ops@drywash.example?subject='+encodeURIComponent('Yard walk request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nBest day: '+f.date.value+'\nZIP: '+f.zip.value+'\n\n'+f.note.value)});
calc();
(function(){
 try{
  var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Phoenix',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),o={};
  p.forEach(function(x){o[x.type]=x.value});
  var h=+o.hour%24,wd=o.weekday,open,close;
  if(wd==='Sun'){open=false}else if(wd==='Sat'){open=h>=7&&h<12;close='noon'}else{open=h>=7&&h<16;close='4 pm'}
  $('open').textContent=(open?'Open now, until '+close+' Arizona time. ':'Closed now. ')+'Mon to Fri 7 am to 4 pm, Sat 7 am to noon.';
 }catch(e){}
})();
})();
