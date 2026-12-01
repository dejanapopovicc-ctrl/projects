(function(){
  var caps={clinic:['Light brick and glass, built beside a working practice. We phased the site so patients kept their entrance.','An open clinic in light brick and glass.'],
    office:['Open floors with exposed ceilings, built floor by floor inside an occupied building with noisy work scheduled after hours.','A tenant improvement with exposed ceilings and long windows.'],
    tower:['A steel-frame office building going up in the middle of the city, with deliveries sequenced to keep the street open.','A mid-rise office frame with a tower crane.']};
  var img=document.getElementById('stageImg'),cap=document.getElementById('stageCap'),st=document.querySelector('.stage');
  var tabs=document.querySelectorAll('.list button');
  function show(b){
    var k=b.dataset.img;
    tabs.forEach(function(t){t.setAttribute('aria-selected',t===b?'true':'false');});
    st.classList.add('sw');
    setTimeout(function(){img.src=img.dataset[k];img.alt=caps[k][1];cap.textContent=caps[k][0];st.classList.remove('sw');},180);
  }
  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){show(b);});
    b.addEventListener('keydown',function(e){
      var n=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;
      if(n){e.preventDefault();var t=tabs[(i+n+tabs.length)%tabs.length];t.focus();show(t);}
    });
  });
  var f=document.getElementById('bf');
  /* the schedule planner fills the note; typing in it marks it dirty so the planner stops overwriting */
  var noteEl=document.querySelector('#bf textarea[name=note]');if(noteEl)noteEl.addEventListener('input',function(){noteEl.dataset.dirty='1';});
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();var d=new FormData(f);
    var body='Name and company: '+d.get('name')+'\nEmail: '+d.get('email')+'\nProject type: '+d.get('type')+'\n\n'+(d.get('note')||'');
    location.href='mailto:preconstruction@norquistvale.example?subject='+encodeURIComponent('Proposal request')+'&body='+encodeURIComponent(body);
  });}
})();
