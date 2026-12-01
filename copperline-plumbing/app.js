(function(){
var PR=[
{id:'burst',n:'Pipe burst or flooding',d:'Water is pouring or spreading',lv:0,
 m:'Every minute adds damage to floors and walls. Stopping the water comes first, the repair second.',
 st:['Turn the main valve off. It is where the line enters the house, near the meter or on a basement wall.','Open the lowest tap to drain the pipes, and switch off the water heater.','Move valuables and photograph the damage for insurance.','Call us.'],
 ca:[['Burst section of pipe',250,950],['Failed fitting or valve',180,520],['Pipe behind a wall (access and repair)',650,1800]],t:'Dispatch about 90 minutes'},
{id:'heater',n:'Water heater leaking',d:'Puddle under the tank',lv:0,
 m:'A small drip can turn into a full tank on the floor. Shut off the supply before it does.',
 st:['Close the cold water valve on top of the tank.','Turn off the power at the breaker, or the gas valve to pilot.','Do not touch the tank if standing water is near electrical items.','Call us.'],
 ca:[['Valve or fitting leak',180,450],['Replace the tank, 40 to 50 gallon',1350,2600],['Tankless install',2800,4900]],t:'Same day, replacement 3 to 4 hours'},
{id:'sewer',n:'Drain backing up',d:'Sewer smell or water coming up',lv:1,
 m:'Water coming up from the lowest drain usually means a main line blockage.',
 st:['Stop using sinks, showers and the washing machine.','Do not run a chemical cleaner on a full line.','Keep children and pets away from the water.','Call us today.'],
 ca:[['Main line cleared',175,450],['Camera inspection',350,650],['Sewer line repair or liner',2800,9500]],t:'Same day'},
{id:'nohot',n:'No hot water',d:'Taps run cold',lv:1,
 m:'Most of the time it is a failed element, thermostat or pilot, not a new tank.',
 st:['Check the breaker or gas pilot.','Look under the heater for any water.','Use the kettle for now. We will tell you if it is a repair or a swap.'],
 ca:[['Element or thermostat',150,450],['Gas valve or burner',220,620],['Replace the tank',1350,2600]],t:'Same day'},
{id:'clog',n:'Slow or clogged drain',d:'Sink, tub or shower',lv:2,
 m:'A single slow drain is rarely an emergency, but it gets worse.',
 st:['Try a plunger first, not a chemical cleaner.','If two drains are slow together, tell us. That points to the main line.'],
 ca:[['Drain cleared',150,350],['Trap or pipe section replaced',220,480]],t:'Book this week'},
{id:'toilet',n:'Toilet running or blocked',d:'Will not flush, keeps filling',lv:2,
 m:'A running toilet can waste hundreds of gallons a day.',
 st:['Turn the small valve behind the toilet clockwise to stop it.','Lift the tank lid and check the flapper and chain.'],
 ca:[['Flapper or fill valve',120,220],['Blockage cleared',150,320],['New toilet installed',380,720]],t:'Book this week'},
{id:'press',n:'Low water pressure',d:'Weak flow at taps or showers',lv:2,
 m:'Check whether it is one fixture or the whole house first.',
 st:['One tap only: clean the aerator or shower head.','Whole house: check the main valve is fully open and tell us.'],
 ca:[['Aerator or cartridge',140,260],['Pressure regulator',350,850],['Corroded supply line',650,2200]],t:'Book this week'},
{id:'drip',n:'Dripping faucet',d:'Tap or fixture that will not shut off',lv:2,
 m:'A steady drip is a worn cartridge or washer.',
 st:['Close the small valve under the sink to stop it.','Take a photo of the faucet brand if you can.'],
 ca:[['Cartridge or washer',140,260],['New faucet fitted',220,520]],t:'Book this week'}];
var P=[['Emergency call-out, after hours','$149','1 to 2 hr'],['Drain clearing, one drain','$150 to $350','1 hr'],['Toilet repair or replace','$120 to $720','1 to 2 hr'],['Water heater, 50 gallon, installed','$1,350 to $2,600','3 to 4 hr'],['Faucet or fixture installed','$140 to $520','1 hr'],['Camera drain inspection','$350 to $650','1 hr'],['Main shutoff valve replaced','$320 to $780','2 hr'],['Whole-house re-pipe','written quote','2 to 5 days']];
var opts=document.getElementById('opts'),res=document.getElementById('res'),cur=null;
var money=function(n){return '$'+n.toLocaleString('en-US')};
PR.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='op';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');
 b.innerHTML='<b>'+p.n+'</b><span>'+p.d+'</span>';b.onclick=function(){cur=p;[].forEach.call(opts.children,function(o){o.classList.remove('on');o.setAttribute('aria-checked','false')});b.classList.add('on');b.setAttribute('aria-checked','true');show();if(matchMedia('(max-width:900px)').matches)res.scrollIntoView({behavior:'smooth'})};opts.appendChild(b)});
function nyNow(){var f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date()),o={};f.forEach(function(x){o[x.type]=x.value});return {d:o.weekday,h:+o.hour%24}}
function open(){var t=nyNow();if(t.d==='Sun')return false;if(t.d==='Sat')return t.h>=8&&t.h<14;return t.h>=7&&t.h<18}
var nowEl=document.getElementById('now');nowEl.innerHTML=open()?'<span class="dot on"></span>Office open. Crews are dispatching now.':'<span class="dot"></span>Office closed. The emergency line is answered all night.';
function show(){var p=cur,lv=p.lv,v=['Shut the water off now, then call','Call us today','Book this week'][lv];
 var lo=Math.min.apply(null,p.ca.map(function(c){return c[1]})),hi=Math.max.apply(null,p.ca.map(function(c){return c[2]}));
 var h='<div class="vd v'+lv+'"><span>Urgency</span><b>'+v+'</b></div><h3>'+p.n+'</h3><p>'+p.m+'</p>';
 h+='<h4>Next five minutes</h4><ol class="st">'+p.st.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>';
 if(lv<2)h+='<div class="vw"><p>Quarter-turn valve: handle across the pipe means closed.</p><svg viewBox="0 0 300 120" class="vv" role="img" aria-label="Top view of two valves. Handle across the pipe is closed. Handle along the pipe is open."><g fill="none" stroke="#0E2238" stroke-width="5"><path d="M6 52h56M98 52h56M190 52h56" /><rect x="62" y="38" width="36" height="28" rx="6"/><rect x="154" y="38" width="36" height="28" rx="6"/></g><path d="M80 52V12" stroke="#B05A24" stroke-width="9" stroke-linecap="round"/><path d="M158 52h80" stroke="none"/><path d="M172 38V24M172 24h56" stroke="#B05A24" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="172" cy="52" r="0"/><text x="80" y="96" text-anchor="middle" font-size="14" fill="#0E2238" font-family="DM Sans,sans-serif">Closed</text><text x="172" y="96" text-anchor="middle" font-size="14" fill="#0E2238" font-family="DM Sans,sans-serif">Open</text></svg></div>';
 h+='<h4>What it usually costs</h4><ul class="ca">'+p.ca.map(function(c){return '<li><span>'+c[0]+'</span><b>'+money(c[1])+' to '+money(c[2])+'</b></li>'}).join('')+'</ul>';
 var o=open(),extra=lv===0&&!o?' After hours visit fee $149.':'';
 h+='<p class="rng">Planning range <b>'+money(lo)+' to '+money(hi)+'</b><small>'+p.t+'.'+extra+'</small></p>';
 h+='<button class="btn" id="bk" type="button">Send a plumber</button><p class="fine">Planning ranges only. The plumber confirms the price before starting.</p>';
 res.innerHTML=h;
 document.getElementById('bk').onclick=function(){var f=document.getElementById('bf');if(!f.note.dataset.dirty)f.note.value='Problem: '+p.n+' ('+p.d.toLowerCase()+'). Urgency shown: '+v+'.';document.getElementById('book').scrollIntoView({behavior:'smooth'});setTimeout(function(){f.name.focus({preventScroll:true})},500)}}
document.getElementById('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
document.getElementById('bf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=document.getElementById('err');
 if(!f.name.value.trim()||!f.phone.value.trim()){er.textContent='Add your name and phone so the plumber can call you.';return}er.textContent='';
 location.href='mailto:office@copperlineplumbing.example?subject='+encodeURIComponent('Plumber request')+'&body='+encodeURIComponent('Name: '+f.name.value+'\nPhone: '+f.phone.value+'\nAddress: '+f.addr.value+'\n\n'+f.note.value)});
})();
(function(){var n=document.querySelector('#bf textarea[name=note]');if(n)n.addEventListener('input',function(){n.dataset.dirty='1';});})();
