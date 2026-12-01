(function(){
  var f=document.getElementById('bf');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(f);
    var body='Project type: '+d.get('type')+'\nName: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+(d.get('note')||'');
    location.href='mailto:hello@harrowfinch.example?subject='+encodeURIComponent('Project enquiry from '+d.get('name'))+'&body='+encodeURIComponent(body);
  });}
  var det=document.querySelectorAll('.acc details');
  det.forEach(function(d){d.addEventListener('toggle',function(){
    if(d.open){det.forEach(function(o){if(o!==d)o.open=false;});}
  });});
})();
(function(){var n=document.querySelector('#bf textarea[name=note]');if(n)n.addEventListener('input',function(){n.dataset.dirty='1';});})();
