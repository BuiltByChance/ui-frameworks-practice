import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import './cart.css';

const initial=[
  {id:'a',name:'设计手册',price:1200,stock:2,qty:1},
  {id:'b',name:'练习册',price:500,stock:3,qty:0}
];

function Line({item,onChange}){
  return <article>
    <strong>{item.name}</strong>
    <button aria-label={'减少'+item.name} disabled={!item.qty}
      onClick={()=>onChange(item.id,-1)}>−</button>
    <span>{item.qty}</span>
    <button aria-label={'增加'+item.name} disabled={item.qty>=item.stock}
      onClick={()=>onChange(item.id,1)}>+</button>
  </article>;
}

function Cart(){
  const [rows,setRows]=useState(initial);
  const total=rows.reduce((s,r)=>s+r.qty*r.price,0);
  function change(id,delta){
    setRows(previous=>previous.map(r=>r.id===id
      ? {...r,qty:Math.max(0,Math.min(r.stock,r.qty+delta))}
      : r));
  }
  return <main>
    <h1>购书清单</h1>
    {rows.map(r=><Line key={r.id} item={r} onChange={change}/>)}
    <output>合计 {(total/100).toFixed(2)} 元</output>
    <button onClick={()=>setRows(initial)}>重置</button>
  </main>;
}
createRoot(document.querySelector('#app')).render(<Cart/>);
