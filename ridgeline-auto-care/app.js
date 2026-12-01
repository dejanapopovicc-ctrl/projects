(function(){
var I={
engine:'<path d="M9 19h5v-5h9v-4h9v4h4v6h5v12h-5v5H18l-5-5h-4z"/>',
oil:'<path d="M6 30h20l6-9h9"/><path d="M12 30v7h18v-7"/><path d="M41 28c-3 3-3 6 0 7 3-1 3-4 0-7z"/>',
battery:'<rect x="6" y="16" width="36" height="22" rx="2"/><path d="M13 12v4M35 12v4M14 27h8M32 23v8M28 27h8"/>',
coolant:'<path d="M18 8h6v19.5a6.5 6.5 0 1 1-6 0z"/><path d="M28 14h12M28 22h12M30 31c3-2 5 2 8 0s3 2 4 1"/>',
brake:'<circle cx="24" cy="24" r="9"/><path d="M24 19v6M24 28.5v.5"/><path d="M11 14a16 16 0 0 0 0 20M37 14a16 16 0 0 1 0 20"/>',
abs:'<circle cx="24" cy="24" r="12"/><text x="24" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" stroke="none" font-family="Barlow,sans-serif">ABS</text><path d="M8 14a16 16 0 0 0 0 20M40 14a16 16 0 0 1 0 20"/>',
tpms:'<path d="M12 37V22c0-8 6-13 12-13s12 5 12 13v15l-4-3H16z"/><path d="M24 17v8M24 29v.5"/>',
airbag:'<circle cx="16" cy="12" r="4"/><path d="M16 18v12l8 6M16 22h8"/><circle cx="34" cy="28" r="8"/>',
steer:'<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="4"/><path d="M8 24h12M28 24h12M24 28v12"/>',
skid:'<path d="M9 28l3-8h17l4 8z"/><circle cx="15" cy="30" r="2"/><circle cx="28" cy="30" r="2"/><path d="M6 38c4-3 6 3 10 0s6 3 10 0 6 3 10 0 3 2 6 0"/>',
wrench:'<path d="M30 8a9 9 0 0 0-8 12L9 33a4 4 0 0 0 6 6l13-13a9 9 0 0 0 12-8l-6 4-5-2-2-5z"/>',
gear:'<circle cx="24" cy="24" r="8"/><path d="M24 8v6M24 34v6M8 24h6M34 24h6M13 13l4 4M31 31l4 4M35 13l-4 4M17 31l-4 4"/>'
};
var L=[
{id:'engine',n:'Check engine',c:'amber',lv:1,
 m:'The engine computer found a fault in the engine or emissions system. A steady light is a warning, not an emergency.',
 ca:[['Loose or worn fuel cap',0,25],['Oxygen sensor',180,420],['Spark plugs or ignition coil',160,520],['Catalytic converter',950,2100]],
 do:['Check the fuel cap is clicked tight.','Drive gently and avoid towing.','Book a scan. It is credited if you go ahead with the repair.'],t:'Scan takes about 45 minutes',
 fl:{lv:0,m:'A flashing light means the engine is misfiring hard. Unburnt fuel can ruin the catalytic converter within minutes.',ca:[['Ignition coil or plugs',160,520],['Fuel injector',240,680],['Catalytic converter if driven on',950,2100]],do:['Ease off the throttle and pull over when it is safe.','Switch off. Do not keep driving to reach us.','Call us for a tow quote.'],t:'Tow and scan, same day when possible'}},
{id:'oil',n:'Oil pressure',c:'red',lv:0,
 m:'Oil is not reaching the engine as it should. Metal parts can start grinding within a minute or two.',
 ca:[['Oil level very low',45,95],['Oil pressure sensor',140,320],['Oil leak (gasket or filter)',180,650],['Oil pump or engine damage',900,3500]],
 do:['Pull over and switch off straight away.','Wait five minutes, then check the dipstick.','If the level is low, add oil only if you carry it. Do not restart if it stays on. Call for a tow.'],t:'Same day, we will make room'},
{id:'battery',n:'Battery or charging',c:'red',lv:1,
 m:'The car is running on battery alone because the alternator is not charging. You may have 20 to 40 minutes.',
 ca:[['Battery at end of life',180,320],['Drive belt',120,260],['Alternator',450,850]],
 do:['Switch off the radio, heated seats and air conditioning.','Drive straight to us or home. Do not stop the engine on the way.','Cold Denver mornings often finish a weak battery.'],t:'Test 20 minutes, replacement same day'},
{id:'coolant',n:'Engine temperature',c:'red',lv:0,
 m:'The engine is overheating. Keep driving and the head gasket can fail, which is the costly one.',
 ca:[['Low coolant or hose',90,260],['Thermostat',190,450],['Water pump or radiator',650,1400],['Head gasket',1800,3200]],
 do:['Pull over and switch off.','Do not open the radiator cap. Wait 30 minutes.','Top up with coolant only once cool, then call us.'],t:'Diagnosis same day, repair 1 to 3 days'},
{id:'brake',n:'Brake system',c:'red',lv:0,
 m:'The brake warning can be as simple as the parking brake being on, or as serious as low brake fluid.',
 ca:[['Parking brake not released',0,0],['Worn brake pads',220,420],['Brake fluid leak',180,650],['Master cylinder',420,900]],
 do:['Check the parking brake is fully down.','If the pedal feels soft or sinks, stop driving.','Call us and we will tell you whether it is safe to roll in.'],t:'Brake check 30 minutes'},
{id:'abs',n:'Anti-lock brakes',c:'amber',lv:1,
 m:'Normal braking still works, but the anti-lock help on wet and icy roads is switched off.',
 ca:[['Wheel speed sensor',140,320],['Tone ring or wiring',180,460],['ABS module',450,1100]],
 do:['Leave extra stopping distance on snow.','Book within a few days.'],t:'Scan 45 minutes, sensors same day'},
{id:'tpms',n:'Tire pressure',c:'amber',lv:2,
 m:'At least one tire is 25 percent or more below the pressure printed in the door jamb. Cold snaps do this often.',
 ca:[['Just needs air',0,0],['Slow puncture patch',25,45],['Pressure sensor',85,160],['New tire',140,320]],
 do:['Check all four tires with a gauge.','Fill to the door jamb figure.','If it returns within a day or two, bring it in.'],t:'Patch or air 20 minutes'},
{id:'airbag',n:'Airbag',c:'red',lv:1,
 m:'The airbag or seat belt system has a fault, so it may not fire in a crash. The car still drives normally.',
 ca:[['Seat belt buckle or sensor',150,450],['Clock spring',280,650],['Airbag control module',600,1400]],
 do:['Do not wait on this one. Book within days.','Tell passengers the airbag may be off.'],t:'Scan 45 minutes, repair often same day'},
{id:'steer',n:'Power steering',c:'red',lv:1,
 m:'Steering help has dropped out or reduced. The wheel still turns, but it can be heavy at low speed.',
 ca:[['Low fluid or hose leak',140,420],['Steering sensor',220,560],['Electric steering motor or rack',650,1900]],
 do:['Drive slowly and straight to the shop.','Avoid tight parking manoeuvres.'],t:'Check 1 hour'},
{id:'skid',n:'Traction and stability',c:'amber',lv:2,
 m:'If it flashes while you drive, the system is working because the road is slippery. If it stays on, the system has a fault.',
 ca:[['Working normally (flashing)',0,0],['Steering angle sensor',250,650],['Wheel speed sensor',140,320]],
 do:['Flashing: ease off the throttle and leave more room.','Steady: drive as normal and book when convenient.'],t:'Scan 45 minutes'},
{id:'wrench',n:'Service due',c:'amber',lv:2,
 m:'A reminder from the car that a scheduled service is due. Nothing is wrong.',
 ca:[['Oil and filter change',79,119],['Inspection and tire rotation',59,95],['Major service',289,449]],
 do:['Book at your convenience.','Bring your service book if you have one.'],t:'Oil change 45 minutes'},
{id:'gear',n:'Transmission',c:'amber',lv:1,
 m:'The gearbox is reporting a fault or running hot. Shifts may feel rough or the car may stay in one gear.',
 ca:[['Fluid service',190,320],['Shift solenoid',350,900],['Clutch pack or major repair',1800,4200]],
 do:['Avoid towing and hard acceleration.','If it smells burnt or will not shift, stop and call.'],t:'Scan and fluid check 1 hour'}
];
var P=[['Oil and filter change, full synthetic','$79 to $119','45 min'],['Diagnostic scan (credited to repair)','$95','45 min'],['Front brake pads and rotor check','$220 to $420 per axle','2 hr'],['Battery test and replacement','$180 to $320','30 min'],['Tire rotation and balance','$35 to $79','30 min'],['Coolant service','$149 to $219','1 hr'],['Four-wheel alignment','$119','1 hr'],['Air conditioning recharge','$169','1 hr']];
var cl=document.getElementById('cl'),res=document.getElementById('res'),cur=null,flash=false,filt='all';
var f$=function(a,b){return a===b?(a?'$'+a.toLocaleString('en-US'):'No charge'):'$'+a.toLocaleString('en-US')+' to $'+b.toLocaleString('en-US')};
function tiles(){cl.innerHTML='';L.forEach(function(x){
 if(filt!=='all'&&x.c!==filt)return;
 var b=document.createElement('button');b.type='button';b.className='tl '+x.c+(cur&&cur.id===x.id?' on':'');b.setAttribute('aria-pressed',cur&&cur.id===x.id?'true':'false');
 b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true">'+I[x.id==='steer'?'steer':x.id]+'</svg><span>'+x.n+'</span>';
 b.onclick=function(){cur=x;flash=false;tiles();show(true)};cl.appendChild(b)})}
function show(focus){
 var x=cur;if(!x)return;
 var d=x,fl=x.fl&&flash;if(fl)d=Object.assign({},x,x.fl);
 var lv=d.lv,vt=['Pull over safely and stop','Safe to drive carefully. Book within days','Safe to drive. Book when convenient'][lv];
 var lo=Math.min.apply(null,d.ca.map(function(c){return c[1]})),hi=Math.max.apply(null,d.ca.map(function(c){return c[2]}));
 var h='<div class="vd v'+lv+'"><span class="vl">Verdict</span><b>'+vt+'</b></div>';
 h+='<h3>'+x.n+' light</h3>';
 if(x.fl)h+='<label class="tg"><input type="checkbox" id="fl"'+(flash?' checked':'')+'><span>It is flashing</span></label>';
 h+='<p>'+d.m+'</p><h4>What it usually turns out to be</h4><ul class="ca">'+d.ca.map(function(c){return '<li><span>'+c[0]+'</span><b>'+f$(c[1],c[2])+'</b></li>'}).join('')+'</ul>';
 h+='<p class="rng">Planning range <b>'+f$(lo,hi)+'</b> <small>'+d.t+'</small></p>';
 h+='<h4>What to do now</h4><ol class="do">'+d.do.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>';
 h+='<button class="btn dark" id="bk" type="button">Book this light in</button><p class="fine">Planning ranges only. We confirm the price after the diagnosis.</p>';
 res.innerHTML=h;
 var fe=document.getElementById('fl');if(fe)fe.onchange=function(){flash=fe.checked;show(false);document.getElementById('fl').focus()};
 document.getElementById('bk').onclick=function(){
  var f=document.getElementById('bf'),n=f.note;
  var ln='Dashboard light: '+x.n+' ('+x.c+(x.fl?(flash?', flashing':', steady'):'')+'). Verdict shown: '+vt+'.';
  if(n.dataset.dirty){n.value=ln+'\n'+n.value.replace(/^Dashboard light:.*\n?/,'');}else{n.value=ln;}
  document.getElementById('book').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.name.focus({preventScroll:true})},500)};
 if(focus&&window.matchMedia('(max-width:900px)').matches)res.scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('.fb').forEach(function(b){b.onclick=function(){filt=b.dataset.f;document.querySelectorAll('.fb').forEach(function(o){var on=o===b;o.classList.toggle('on',on);o.setAttribute('aria-pressed',on)});tiles()}});
tiles();
document.getElementById('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
document.getElementById('bf').note.addEventListener('input',function(){this.dataset.dirty='1'});
document.getElementById('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=document.getElementById('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and a phone number so we can call you back.';return}er.textContent='';
 var body='Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nCar: '+f.car.value+'\nDay: '+f.day.value+'\n\n'+f.note.value;
 location.href='mailto:bays@ridgelineautocare.example?subject='+encodeURIComponent('Diagnosis request')+'&body='+encodeURIComponent(body)});
})();
