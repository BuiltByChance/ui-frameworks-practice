'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--answer')) {
  throw new Error('Usage: node check.cjs [--answer]');
}
const solution = require(process.argv[2] === '--answer' ? './answer.cjs' : './work.cjs');

const start = ()=>[{id:'a',price:1200,stock:2,qty:1},{id:'b',price:500,stock:3,qty:0}];
test('先达到门槛，再回到门槛下',()=>{
  let rows=start();
  for (const [id,delta,total,gap] of [
    ['a',1,2400,600],['b',1,2900,100],['b',1,3400,0],['a',-1,2200,800]
  ]) {
    const result=solution(rows,{id,delta});
    assert.deepEqual([result.total,result.gap],[total,gap]);
    rows=result.rows;
  }
});
test('不能超卖或退成负数',()=>{
  const r=solution(start(),{id:'b',delta:8});
  assert.equal(r.rows[1].qty,3);
  assert.equal(solution(r.rows,{id:'b',delta:-9}).rows[1].qty,0);
});
test('首份状态未污染，未改行保持引用',()=>{
  const initial=Object.freeze(start().map(Object.freeze));
  const next=solution(initial,{id:'a',delta:1});
  assert.deepEqual(initial,start());
  assert.notEqual(next.rows[0],initial[0]);
  assert.equal(next.rows[1],initial[1]);
});
test('已移除的书不影响剩余行',()=>{
  const r=solution(start(),{id:'missing',delta:1});
  assert.deepEqual(r,{rows:start(),total:1200,gap:1800});
});
