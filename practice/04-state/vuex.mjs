import {createStore} from 'vuex';
import {verify,clamp} from './spec.mjs';

const store=createStore({
  state:()=>({count:0}),strict:true,
  getters:{cents:s=>s.count*1200},
  mutations:{adjust(s,n){s.count=clamp(s.count+n)}},
  actions:{addAfterQuote:async ({commit},getQuote)=>{
    if(await getQuote())commit('adjust',1);
  }}
});
verify('Vuex',()=>store.state.count,n=>store.commit('adjust',n),
  fn=>store.subscribe(fn));
