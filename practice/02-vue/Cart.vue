<script setup>
import {ref,computed} from 'vue';
import Line from './Line.vue';
function initial(){
  return [
    {id:'a',name:'设计手册',price:1200,stock:2,qty:1},
    {id:'b',name:'练习册',price:500,stock:3,qty:0}
  ];
}
const rows=ref(initial());
const total=computed(()=>rows.value.reduce((sum,item)=>sum+item.price*item.qty,0));
function change(id,step){
  const row=rows.value.find(r=>r.id===id);
  if (row) row.qty=Math.max(0,Math.min(row.stock,row.qty+step));
}
function reset(){ rows.value=initial(); }
</script>
<template>
  <main>
    <h1>购书清单</h1>
    <Line v-for="item in rows" :key="item.id" :item="item" @adjust="change" />
    <output>合计 {{ (total/100).toFixed(2) }} 元</output>
    <button @click="reset">重置</button>
  </main>
</template>
