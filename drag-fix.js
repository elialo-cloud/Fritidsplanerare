/* Replaces the old drag patch: live block movement + week planning. */
(function(){
  const addDays=d=>n=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  window.weekAddDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  window.weekMonday=d=>{const x=new Date(d+'T12:00:00'),day=x.getDay()||7;x.setDate(x.getDate()-day+1);return x.toISOString().slice(0,10)};
  window.showWeek=function(d){state.selected=null;state.weekDate=weekMonday(d||state.weekDate||new Date().toISOString().slice(0,10));save();renderWeek()};
  window.renderWeek=function(){const mon=state.weekDate,days=Array.from({length:7},(_,i)=>weekAddDays(mon,i));const html=days.map(d=>{const day=state.days.find(x=>x.date===d),acts=day?[...day.activities].sort((a,b)=>mins(a.start)-mins(b.start)):[];return `<section class="week-day ${day?'has-day':'empty-day'}"><button class="week-day-head" onclick="${day?`openDay('${day.id}')`:`createWeekDay('${d}')`}"><span>${new Date(d+'T12:00:00').toLocaleDateString('sv-SE',{weekday:'short',day:'numeric',month:'short'})}</span><b>${day?esc(day.type):'＋ Skapa dag'}</b></button>${day?acts.map(a=>`<button class="week-block" onclick="openDay('${day.id}')"><strong>${esc(a.emoji||'✦')} ${esc(a.name)}</strong><small>${a.start}–${a.end}</small></button>`).join(''):`<button class="week-add" onclick="createWeekDay('${d}')">＋ Lägg till dag</button>`}</section>`}).join('');document.getElementById('main').innerHTML=`<div class="week-page"><div class="week-head"><div><button class="back" onclick="home()">← Dagar</button><div class="kicker">Veckoöversikt</div><h1>Veckoplanering</h1><p>${esc(dateLabel(mon))} – ${esc(dateLabel(weekAddDays(mon,6)))}</p></div><div class="week-nav"><button class="secondary" onclick="showWeek(weekAddDays(state.weekDate,-7))">← Förra veckan</button><button class="secondary" onclick="showWeek(new Date().toISOString().slice(0,10))">Idag</button><button class="secondary" onclick="showWeek(weekAddDays(state.weekDate,7))">Nästa vecka →</button></div></div><div class="week-grid">${html}</div></div>`};
  window.createWeekDay=function(date){const d={id:uid(),date:date,type:'Övrigt',children:0,responsible:'',activities:[],lunch:'11:30',snack:'14:30',notes:''};state.days.push(d);state.selected=d.id;state.weekDate=null;save();renderEditor()};
  const oldRenderHome=window.renderHome;window.renderHome=function(){oldRenderHome();const head=document.querySelector('.home-head');if(head&&!head.querySelector('.week-home-btn')){const b=document.createElement('button');b.className='secondary week-home-btn';b.textContent='▦ Veckoplanering';b.onclick=()=>showWeek();head.appendChild(b)}};
  let drag=null, suppressClick=false;
  const snapMinutes=30, pxPerMinute=HOUR/60;
  const scheduleEl=()=>document.getElementById('schedule');
  const getDrop=(clientY,offset=0)=>{
    const s=scheduleEl();if(!s)return null;
    const r=s.getBoundingClientRect();
    const y=clientY-r.top+(s.scrollTop||0)-offset;
    const duration=drag&&drag.kind==='move'?drag.duration:60;
    const raw=START*60+Math.round(y/pxPerMinute/snapMinutes)*snapMinutes;
    return Math.max(START*60,Math.min(END*60-duration,raw));
  };
  window.attachScheduleEvents=function(){
    const s=scheduleEl();if(!s)return;
    document.querySelectorAll('.activity-block').forEach(el=>{
      if(el.dataset.dragReady)return;el.dataset.dragReady='1';
      el.addEventListener('pointerdown',startMove);
    });
  };
  function startMove(e){
    if(e.button!==undefined&&e.button!==0)return;
    if(e.target.closest('.delete'))return;
    const el=e.currentTarget,a=getDay()?.activities.find(x=>x.id===el.dataset.id);if(!a)return;
    const rect=el.getBoundingClientRect();
    drag={kind:'move',id:a.id,duration:Math.max(30,mins(a.end)-mins(a.start)),
      grabOffset:e.clientY-rect.top, moved:false,el,pointerId:e.pointerId,initialY:e.clientY,startY:e.clientY};
    el.classList.add('dragging');
    try{el.setPointerCapture(e.pointerId)}catch(_){}
    document.body.style.userSelect='none';e.preventDefault();
  }
  window.paletteDown=function(e,i){
    if(e.button!==undefined&&e.button!==0)return;
    const t=tools[i],ghost=document.createElement('div');
    ghost.className='drag-ghost';ghost.textContent=t.e+' '+t.n;document.body.appendChild(ghost);
    drag={kind:'new',tool:i,grabOffset:0,moved:false,ghost,pointerId:e.pointerId,initialY:e.clientY,startY:e.clientY};
    try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}
    ghost.style.left=(e.clientX+14)+'px';ghost.style.top=(e.clientY+14)+'px';
    document.body.style.userSelect='none';e.preventDefault();
  };
  function onMove(e){
    if(!drag|| (drag.pointerId!==undefined&&e.pointerId!==drag.pointerId))return;
    if(Math.abs(e.clientY-(drag.startY??e.clientY))>4)drag.moved=true;
    const ghost=drag.ghost;
    if(ghost){ghost.style.left=(e.clientX+14)+'px';ghost.style.top=(e.clientY+14)+'px'}
    const s=scheduleEl();if(!s)return;
    const r=s.getBoundingClientRect(),inside=e.clientY>=r.top&&e.clientY<=r.bottom;
    const line=document.getElementById('dropLine');
    if(!inside){if(line)line.style.opacity='0';return}
    const start=getDrop(e.clientY,drag.kind==='move'?drag.grabOffset:0);
    const top=(start-START*60)*pxPerMinute;
    if(line){line.style.top=top+'px';line.style.opacity='1'}
    if(drag.kind==='move'){
      drag.moved=drag.moved||Math.abs(e.clientY-(drag.initialY??e.clientY))>4;
      const originalTop=(mins(getDay().activities.find(x=>x.id===drag.id).start)-START*60)*pxPerMinute;
      drag.el.style.transform='translateY('+(top-originalTop)+'px)';
    }
    e.preventDefault();
  }
  function onUp(e){
    if(!drag|| (drag.pointerId!==undefined&&e.pointerId!==drag.pointerId))return;
    const current=drag,s=scheduleEl(),r=s?.getBoundingClientRect();
    if(current.kind==='move'&&current.moved)suppressClick=true;
    const inside=!!r&&e.clientY>=r.top&&e.clientY<=r.bottom;
    if(inside){
      const start=getDrop(e.clientY,current.kind==='move'?current.grabOffset:0);
      if(current.kind==='new'){
        const t=tools[current.tool];
        addActivity({name:t.n,emoji:t.e,placeType:t.p,material:t.m,start:time(start),end:time(start+60)});
        suppressClick=true;
      }else if(current.moved){
        const a=getDay()?.activities.find(x=>x.id===current.id);
        if(a){a.start=time(start);a.end=time(start+current.duration);save();renderEditor();suppressClick=true}
      }
    }
    finishDrag();
  }
  function finishDrag(){
    if(drag?.ghost)drag.ghost.remove();
    document.querySelectorAll('.activity-block.dragging').forEach(el=>{el.classList.remove('dragging');el.style.transform=''});
    const line=document.getElementById('dropLine');if(line){line.style.opacity='0';line.style.top=''}
    drag=null;document.body.style.userSelect='';
  }
  function onCancel(e){if(drag&&(drag.pointerId===undefined||e.pointerId===drag.pointerId))finishDrag()}
  document.addEventListener('pointermove',onMove,{passive:false});
  document.addEventListener('pointerup',onUp);
  document.addEventListener('pointercancel',onCancel);
  document.addEventListener('click',e=>{
    if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();return}
    const del=e.target.closest('.delete');if(del)return;
    const block=e.target.closest('.activity-block');if(block)openActivity(block.dataset.id);
  },true);

})();
