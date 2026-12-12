import assert from 'node:assert/strict';

export function verify(label,read,change,watch){
  const trace = [read()];
  const stop=watch(()=>trace.push(read()));
  change(1); change(1); change(-1);
  assert.deepEqual(trace,[0,1,2,1]);
  stop();
  change(-1);
  assert.equal(read(),0);
  assert.equal(trace.length,4);
  change(-1);assert.equal(read(),0);
  change(8);assert.equal(read(),2);
  console.log(label,trace.join(' → '),'unsubscribed and bounded');
}
export const clamp=n=>Math.max(0,Math.min(2,n));
