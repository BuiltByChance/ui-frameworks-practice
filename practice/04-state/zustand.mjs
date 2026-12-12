import {createStore} from 'zustand/vanilla';
import {verify,clamp} from './spec.mjs';

const store=createStore(set=>({
  count:0,
  adjust:n=>set(s=>({count:clamp(s.count+n)}))
}));
verify('Zustand',()=>store.getState().count,
  n=>store.getState().adjust(n),
  fn=>store.subscribe(fn));
