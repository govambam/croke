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
    el('turn').textContent = done ? 'Final result' : `Turn ${game.turn+1} of 16 · ${active}`;
    el('prompt').textContent = done ? points[0]===points[1] ? 'Game tied' : `${names[+(points[1]>points[0])]} wins` : current ? `Edit ${names[current.owner]} disc` : game.entered ? 'Check the position' : `${active} to shoot`;
    el('hint').textContent = done ? 'The scorecard has all four rounds.' : current ? 'Tap an empty spot to move this disc, or choose its outcome.' : game.entered ? 'Update any displaced discs, then finish the turn.' : 'Tap to place the new disc, or choose its outcome. Tap any existing disc to edit it.';
    el('scores').innerHTML = names.map((name,i) => `<div class="score"><small>${name}</small><b>${Number(raw[i])}</b><span>${Number(bank[i])} banked 20s</span></div>`).join('');
    el('gamePoints').textContent = `Game points: Ivory ${points[0]} · Ebony ${points[1]}${done?' | Showing round 4 totals':''}`;
    el('pieces').innerHTML = game.discs.map(disc => `<g class="${disc.owner?'ebony':'ivory'}" transform="translate(${Number(disc.x)},${Number(disc.y)})">${selected===disc.id?circle(11,'class="selected" fill="none" stroke-width="2"'):''}${circle(Singles.board.disc,'class="disc"')}<text y="2.8">${disc.owner?'E':'I'}</text></g>`).join('');
    el('undo').disabled = !past.length; el('finish').disabled = done || !game.entered;
    el('finish').textContent = game.turn===15?'Score round →':'Finish turn →';
    el('bank').disabled = el('ditch').disabled = done || (game.entered && !current);
    el('cancel').hidden = !current;
    el('history').innerHTML = game.results.length ? '<table><tr><th>Round</th><th>Raw I : E</th><th>Points I : E</th></tr>'+game.results.map((result,i)=>`<tr><td>${i+1}</td><td>${result.raw.map(Number).join(' : ')}</td><td>${result.points.map(Number).join(' : ')}</td></tr>`).join('')+'</table>' : 'No rounds scored yet.';
    el('status').textContent = message;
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
  surface.addEventListener('click',event=>{
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(surface.getScreenCTM().inverse());
    tap(point.x,point.y);
  });
  const cursor=el('cursor');
  surface.onblur=()=>cursor.setAttribute('visibility','hidden');
  surface.onkeydown=event=>{
    const delta=event.shiftKey?10:1;
    const directions={ArrowLeft:[-delta,0],ArrowRight:[delta,0],ArrowUp:[0,-delta],ArrowDown:[0,delta]};
    if (directions[event.key]) { const [dx,dy]=directions[event.key]; aim={x:Math.max(-222,Math.min(222,aim.x+dx)),y:Math.max(-222,Math.min(222,aim.y+dy))}; }
    else if (event.key==='Enter') tap(aim.x,aim.y);
    else if (event.key==='Escape') {selected=null;message='Selection cleared.';render();} else return;
    event.preventDefault(); cursor.setAttribute('cx',aim.x);cursor.setAttribute('cy',aim.y);cursor.setAttribute('visibility','visible');
  };
  el('bank').onclick=()=>record('bank'); el('ditch').onclick=()=>record('ditch');
  el('cancel').onclick=()=>{selected=null;message='Selection cleared.';render();};
  el('finish').onclick=()=>{ const next=Singles.finish(game);change(next,next.results.length>game.results.length?'Round scored. See the scorecard.':'Turn recorded.'); };
  el('undo').onclick=()=>{game=past.pop();selected=null;message='Last action undone.';save();render();};
  el('mode').onchange=event=>{const stub=event.target.value!=='2';el('stub').hidden=!stub;el('singles').hidden=stub;el('stubTitle').textContent=`${event.target.value}-player table`;};
  el('reset').onclick=()=>{if(confirm('Start a new game and clear this scorecard?')){game=Singles.start();past=[];selected=null;message='New game. Ivory opens.';save();render();}};
  render();
})();
