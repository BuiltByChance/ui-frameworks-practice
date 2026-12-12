<script setup>
defineProps({item:{type:Object,required:true}});
const emit=defineEmits(['adjust']);
</script>
<template>
  <article>
    <strong>{{ item.name }}</strong>
    <button :aria-label="'减少'+item.name" :disabled="!item.qty"
      @click="emit('adjust',item.id,-1)">−</button>
    <span>{{ item.qty }}</span>
    <button :aria-label="'增加'+item.name" :disabled="item.qty>=item.stock"
      @click="emit('adjust',item.id,1)">+</button>
  </article>
</template>
