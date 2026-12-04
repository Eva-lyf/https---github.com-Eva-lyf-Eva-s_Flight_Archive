(()=>{
 const area=document.querySelector('.inspect'),line=document.querySelector('.cursor-line');
 const flight=globalThis.fiberAllocation;
 const states=[['Drifting off','I fell asleep after departure. The first hour barely registered.'],['Deep sleep','Time passed without a clear memory of it.'],['Still asleep','Three hours compressed into one indistinct stretch.'],['Awake · eating','I woke up and ate. Small details made this hour feel more present.'],['In and out of sleep','Short naps, brief moments awake. Time felt fragmented.'],['Approaching Los Angeles','Waking up for arrival. My New York reference clock is three hours ahead.']];
 const clock=(utc,zone)=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(utc);
 function show(progress){
  progress=Math.max(0,Math.min(1,progress));
  const elapsed=Math.round(progress*flight.flightDurationMinutes),arrival=elapsed===flight.flightDurationMinutes,index=Math.min(5,Math.floor(progress*6));
  document.querySelector('#moment-title').textContent=arrival?'Arrival · Los Angeles':states[index][0];
  document.querySelector('#moment-description').textContent=arrival?'09:54 in Los Angeles. 12:54 on my New York clock. Five hours and fifty-nine minutes travelled.':states[index][1];
  const instant=flight.departureUtc+elapsed*60000;
  document.querySelector('#ny-time').textContent=clock(instant,flight.departureTimezone);
  document.querySelector('#la-time').textContent=clock(instant,flight.arrivalTimezone);
  document.querySelector('#duration-value').textContent=elapsed<60?elapsed+' m':Math.floor(elapsed/60)+' h'+(elapsed%60?' '+elapsed%60+' m':'');
  const {x,y}=FiberArc.point(1-progress);
  line.style.left=x+'px';line.style.top=y+'px';
  line.style.transform='translate(-50%,-50%)';
  globalThis.flightInspection=Object.freeze({progress,elapsedMinutes:elapsed,utcMilliseconds:instant});
  dispatchEvent(new CustomEvent("flight-progress",{detail:globalThis.flightInspection}));
  area.classList.add('is-active');document.querySelector('.detail-panel').classList.add('visible');
 }
 function hide(){area.classList.remove('is-active');document.querySelector('.detail-panel').classList.remove('visible');}
 area.addEventListener('pointermove',e=>{
  const {left,right}=FiberArc.endpoints(),t=(e.clientX-left.x)/(right.x-left.x);
  if(t<0||t>1||Math.abs(e.clientY-FiberArc.point(t).y)>Math.min(80,innerHeight*.09)){hide();return;}
  show(1-t);
 });
 area.addEventListener('pointerleave',hide);
 area.addEventListener('focusout',e=>{if(!area.contains(e.relatedTarget))hide();});
 area.querySelectorAll('button').forEach((b,i)=>{const select=()=>show(i===0?0:i===5?1:(i+.5)/6);b.addEventListener('focus',select);b.addEventListener('click',select);});
 const trigger=document.querySelector('.plane-button'),ticket=document.querySelector('.ticket');
 function setOpen(open){if(open)hide();document.body.classList.toggle('ticket-open',open);trigger.setAttribute('aria-expanded',String(open));ticket.setAttribute('aria-hidden',String(!open));ticket.inert=!open;}
 trigger.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')setOpen(true);});
 trigger.addEventListener('pointerleave',()=>setOpen(false));
 trigger.addEventListener('focus',()=>{if(trigger.matches(':focus-visible'))setOpen(true);});
 trigger.addEventListener('blur',()=>setOpen(false));
 trigger.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setOpen(trigger.getAttribute('aria-expanded')!=='true');});
 document.addEventListener('pointerdown',e=>{if(!trigger.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
})();
