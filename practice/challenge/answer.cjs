module.exports = function update(rows, {id,delta}) {
  const next = rows.map(row => {
    if (row.id !== id) return row;
    const qty = Math.max(0, Math.min(row.stock, row.qty + delta));
    return qty === row.qty ? row : {...row,qty};
  });
  const total = next.reduce((sum,r)=>sum+r.price*r.qty,0);
  return {rows:next,total,gap:Math.max(0,3000-total)};
};
