import {configureStore,createSlice} from '@reduxjs/toolkit';
import {verify,clamp} from './spec.mjs';

const cart=createSlice({
  name:'cart', initialState:{count:0},
  reducers:{adjust(state,action){ state.count=clamp(state.count+action.payload); }}
});
const store=configureStore({reducer:{cart:cart.reducer}});
const selectCount=state=>state.cart.count;
verify('Redux',()=>selectCount(store.getState()),
  n=>store.dispatch(cart.actions.adjust(n)),
  fn=>store.subscribe(fn));
