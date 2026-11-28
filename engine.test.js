const test = require('node:test');
const assert = require('node:assert/strict');
const rules = require('./engine');
const {start, record, finish, totals, value, shooter} = rules;
test('the whole disc must clear each painted ring',()=>{
  for(const [radius,inside,onLine] of [[64,15,10],[128,10,5],[192,5,0]]){
    const touch = radius - rules.board.disc - rules.board.ink/2;
    assert.equal(value(touch-.01,0),inside); assert.equal(value(0,-touch),onLine);
    assert.equal(value(touch*Math.SQRT1_2,touch*Math.SQRT1_2),onLine);
  }
  assert.equal(value(0,0),15);assert.equal(value(215,0),0);
});
test('opposing shot can reposition, ditch or bank a prior disc for its owner',()=>{
  const game=finish(record(start(),'place',null,20,0));
  const moved=record(game,'place',0,90,0);
  assert.deepEqual(totals(moved),[10,0]);assert.equal(moved.entered,false);
  assert.deepEqual(totals(record(moved,'place',0,192,0)),[0,0]);
  const banked=record(moved,'bank',0);assert.deepEqual(totals(record(banked,'bank')),[20,20]);
  assert.deepEqual(totals(game),[15,0]);
});
test('requires one new disc per turn',()=>{
  assert.throws(()=>finish(start()));const game=record(start(),'ditch');
  assert.throws(()=>record(game,'bank'));assert.throws(()=>record(game,'place',33));
});
test('four complete rounds, alternating openers, wins and ties',()=>{
  let game=start();
  for(let round=0;round<4;round++){
    assert.equal(shooter(game),round%2);
    for(let i=0;i<16;i++) game=finish(record(game,i===0 && round<2?'bank':'ditch'));
    assert.deepEqual(game.results[round].points,[[2,0],[0,2],[1,1],[1,1]][round]);
    assert.deepEqual(totals(game),[0,0]);
  }
  assert.throws(()=>record(game,'bank'));
});
