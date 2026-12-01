(function(){
  var a=document.getElementById('age'),o=document.getElementById('ageout'),b=document.getElementById('bar'),t=document.getElementById('advice');
  function upd(){
    var v=+a.value;o.textContent=v;b.style.width=Math.max(4,v/35*100)+'%';
    var msg,col;
    if(v<8){msg='Young for a shingle roof. Look it over after big storms and keep gutters clear.';col='#7FD1A0';}
    else if(v<16){msg='Middle age. A yearly look at flashing, vents and lifted shingles keeps small problems small.';col='#F2D16A';}
    else if(v<24){msg='Getting on. Granule loss and cracking are common at this age. An inspection will show how much life is left.';col='#F29A62';}
    else{msg='Well past the usual range for asphalt shingles. Plan the replacement before a leak plans it for you.';col='#F2705A';}
    t.textContent=msg;b.style.background=col;
  }
  if(a){a.addEventListener('input',upd);upd();}
  var f=document.getElementById('bf');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();var d=new FormData(f);
    var body='Name: '+d.get('name')+'\nPhone: '+d.get('phone')+'\nAddress: '+d.get('addr')+'\n\n'+(d.get('note')||'');
    location.href='mailto:office@kestrelridge.example?subject='+encodeURIComponent('Inspection request')+'&body='+encodeURIComponent(body);
  });}
  var nt=document.querySelector('#bf textarea[name=note]');if(nt)nt.addEventListener('input',function(){nt.dataset.dirty='1';});
})();
