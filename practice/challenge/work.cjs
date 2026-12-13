'use strict';
module.exports = function update(rows, {id,delta}) {
  const total = rows.reduce((sum,r)=>sum+r.price*r.qty,0);
  const item = rows.find(r=>r.id===id);
  if (item) item.qty += delta;
  return {rows,total,gap:3000-total};
};
