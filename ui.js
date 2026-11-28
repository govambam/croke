/** Browser adapter for Singles: one editable end-of-shot position at a time. */
(() => {
  const el = id => document.getElementById(id);
  const names = ['Ivory','Ebony'];
  const surface = el('surface');
  const picker = el('skin');
  const skinKey = 'counter.skin.v1';
  function showSkin(value) {
    picker.value = [...picker.options].some(option => option.value === value) ? value : 'maple';
    document.documentElement.dataset.skin = picker.value;
    el('skinName').textContent = picker.selectedOptions[0].textContent;
  }
  let preference;
  try { preference = localStorage.getItem(skinKey); } catch {}
  showSkin(preference);
  picker.onchange = () => {
    showSkin(picker.value);
    try { localStorage.setItem(skinKey, picker.value); } catch {}
  };
  const storageKey = 'counter.singles.v1';
  let game = Singles.start(), past = [], selected = null, message = 'Ivory opens the first round.';
  let aim = {x:0,y:30};
  let hover = null, gesture = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.game?.results) && Array.isArray(saved.game.discs) && Array.isArray(saved.past)) {
      game = saved.game; past = saved.past; message = 'Game resumed.';
    }
  } catch { /* Storage is optional. */ }
  const save = () => { try { localStorage.setItem(storageKey,JSON.stringify({game,past})); } catch {} };
  const circle = (radius, attrs = '') => `<circle r="${radius}" ${attrs}/>`;
  const [inner, middle] = Singles.board.rings;
  el('markings').innerHTML = circle(middle,'class="middle"') + circle(inner,'class="inner"') + circle(204,'class="texture"') +
    Singles.board.rings.map(radius => circle(radius,'class="line"')).join('') +
    Array.from({length:4},(_,i) => `<path transform="rotate(${45+i*90})" d="M0 128V192" class="line"/>`).join('') +
    Array.from({length:8},(_,i) => circle(3.3,`transform="rotate(${22.5+i*45}) translate(0 64)" class="peg"`)).join('');
  function render() {
    const done = game.results.length === Singles.board.rounds;
    const last = game.results.at(-1);
    const raw = done ? last.raw : Singles.totals(game);
    const bank = done ? last.bank : game.bank;
    const points = names.map((_,i) => game.results.reduce((sum,result) => sum+result.points[i],0));
    const active = names[Singles.shooter(game)];
    const current = game.discs.find(disc => disc.id === selected);
    el('round').textContent = done ? 'Game complete' : `Round ${game.results.length+1} / 4`;
    el('turn').textContent = done ? 'Final result' : `At the board · Turn ${game.turn+1} of 16`;
    el('prompt').textContent = done ? points[0]===points[1] ? 'Game tied' : `${names[+(points[1]>points[0])]} wins` : `${active}’s turn`;
    el('clock').dataset.owner = active;
    el('badge').textContent = done ? '✓' : active[0];
    el('hint').textContent = done ? 'The scorecard has all four rounds.' : current ? `Editing ${names[current.owner]}: tap its destination, including the gutter.` : game.entered ? 'Drag any displaced discs, then pass play.' : 'Tap to place your disc. Invalid shot? Tap the gutter.';
    el('scores').innerHTML = names.map((name,i) => `<div class="score"><small>${name}</small><b>${Number(raw[i])}</b><span>${Number(bank[i])} banked 20s</span></div>`).join('');
    el('gamePoints').textContent = `Game points: Ivory ${points[0]} · Ebony ${points[1]}${done?' | Showing round 4 totals':''}`;
    el('pieces').innerHTML = game.discs.map(disc => `<g class="${disc.owner?'ebony':'ivory'}" transform="translate(${Number(disc.x)},${Number(disc.y)})">${selected===disc.id?circle(11,'class="selected" fill="none" stroke-width="2"'):''}${circle(Singles.board.disc,'class="disc"')}<text y="2.8">${disc.owner?'E':'I'}</text></g>`).join('');
    el('undo').disabled = !past.length; el('finish').disabled = done || !game.entered;
    el('finish').textContent = done ? 'Game complete' : game.turn===15 ? 'Score round →' : `Next turn · ${names[1-Singles.shooter(game)]} →`;
    el('bank').disabled = done || (game.entered && !current);
    el('cancel').hidden = !current;
    el('history').innerHTML = game.results.length ? '<table><tr><th>Round</th><th>Raw I : E</th><th>Points I : E</th></tr>'+game.results.map((result,i)=>`<tr><td>${i+1}</td><td>${result.raw.map(Number).join(' : ')}</td><td>${result.points.map(Number).join(' : ')}</td></tr>`).join('')+'</table>' : 'No rounds scored yet.';
    el('status').textContent = message;
    preview();
  }
  function change(next, label) { past.push(game); past = past.slice(-160); game=next; selected=null; message=label; save(); render(); }
  function record(outcome,x=0,y=0) {
    try {
      const owner = game.discs.find(disc=>disc.id===selected)?.owner ?? Singles.shooter(game);
      const points = outcome==='bank'?20:outcome==='place'?Singles.value(x,y):0;
      change(Singles.record(game,outcome,selected,x,y),`${names[owner]}: ${points ? `${points} points${outcome==='bank'?' banked':''}.` : 'disc out of play.'}`);
    } catch(error) { message=error.message; render(); }
  }
  function tap(x,y) {
    if (game.results.length===4 || Math.hypot(x,y)>222) return;
    const hit = game.discs.find(disc => Math.hypot(disc.x-x,disc.y-y)<=Singles.board.disc);
    if (hit) { selected = selected===hit.id ? null : hit.id; message=selected===null?'Selection cleared.':`${names[hit.owner]} disc selected.`; render(); }
    else record('place',x,y);
  }
  function boardPoint(event) { return new DOMPoint(event.clientX,event.clientY).matrixTransform(surface.getScreenCTM().inverse()); }
  function hitAt(point) { return game.discs.find(disc=>Math.hypot(disc.x-point.x,disc.y-point.y)<=Singles.board.disc); }
  function dropPoint(point) { return {x:point.x-gesture.offset.x,y:point.y-gesture.offset.y}; }
  function preview() {
    const dragging = gesture?.dragging;
    const point = dragging && hover ? dropPoint(hover) : hover;
    const disc = dragging ? gesture.hit : game.discs.find(piece=>piece.id===selected);
    const visible = point && Math.hypot(point.x,point.y)<=222 && game.results.length<4 && (dragging || (!hitAt(point) && (disc || !game.entered)));
    const ghost = el('ghost');
    ghost.setAttribute('visibility', visible?'visible':'hidden');
    surface.style.cursor = dragging?'grabbing': hover && hitAt(hover)?'grab':visible?'none':'crosshair';
    if (!visible) return;
    const owner = disc?.owner ?? Singles.shooter(game);
    ghost.setAttribute('class',owner?'ebony':'ivory');
    ghost.setAttribute('transform',`translate(${point.x},${point.y})`);
    el('ghostLabel').textContent=names[owner][0];
  }
  surface.onpointerdown=event=>{
    if (!event.isPrimary || event.button!==0 || game.results.length===4) return;
    const start=boardPoint(event),hit=hitAt(start);
    gesture={pointer:event.pointerId,start,hit,dragging:false,offset:{x:hit?start.x-hit.x:0,y:hit?start.y-hit.y:0}};
    surface.setPointerCapture(event.pointerId);
  };
  surface.onpointermove=event=>{
    if (!event.isPrimary) return;
    hover=boardPoint(event); el('cursor').setAttribute('visibility','hidden');
    if (gesture?.hit && Math.hypot(hover.x-gesture.start.x,hover.y-gesture.start.y)>3) gesture.dragging=true;
    preview();
  };
  surface.onpointerup=event=>{
    if (event.pointerId!==gesture?.pointer) return;
    const point=boardPoint(event), drop=dropPoint(point), {dragging,hit}=gesture;
    gesture=null; hover=event.pointerType==='touch'?null:point;
    if (dragging && Math.hypot(drop.x,drop.y)<=222) {selected=hit.id; record('place',drop.x,drop.y);}
    else if (!dragging) tap(point.x,point.y);
    preview();
  };
  surface.onpointercancel=surface.onlostpointercapture=event=>{if(event.pointerId===gesture?.pointer){gesture=null;hover=null;preview();}};
  surface.onpointerleave=()=>{if(!gesture){hover=null;preview();}};
  const cursor=el('cursor');
  surface.onblur=()=>cursor.setAttribute('visibility','hidden');
  surface.onkeydown=event=>{
    const delta=event.shiftKey?10:1;
    const directions={ArrowLeft:[-delta,0],ArrowRight:[delta,0],ArrowUp:[0,-delta],ArrowDown:[0,delta]};
    if (directions[event.key]) { const [dx,dy]=directions[event.key]; aim={x:Math.max(-222,Math.min(222,aim.x+dx)),y:Math.max(-222,Math.min(222,aim.y+dy))}; }
    else if (event.key==='Enter') tap(aim.x,aim.y);
    else if (event.key==='Escape') {selected=null;message='Selection cleared.';render();} else return;
    event.preventDefault(); hover=aim; preview(); cursor.setAttribute('cx',aim.x);cursor.setAttribute('cy',aim.y);cursor.setAttribute('visibility','visible');
  };
  el('bank').onclick=()=>record('bank');
  el('cancel').onclick=()=>{selected=null;message='Selection cleared.';render();};
  el('finish').onclick=()=>{ const next=Singles.finish(game);change(next,next.results.length>game.results.length?'Round scored. See the scorecard.':'Turn recorded.'); };
  document.addEventListener('keydown',event=>{
    if (event.code!=='Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || gesture || el('singles').hidden || el('finish').disabled || event.target.closest('button,select,summary,input,textarea,a,[contenteditable]')) return;
    event.preventDefault(); el('finish').click();
  });
  el('undo').onclick=()=>{game=past.pop();selected=null;message='Last action undone.';save();render();};
  el('mode').onchange=event=>{const stub=event.target.value!=='2';el('stub').hidden=!stub;el('singles').hidden=stub;el('stubTitle').textContent=`${event.target.value}-player table`;};
  el('reset').onclick=()=>{if(confirm('Start a new game and clear this scorecard?')){game=Singles.start();past=[];selected=null;message='New game. Ivory opens.';save();render();}};
  render();
})();
