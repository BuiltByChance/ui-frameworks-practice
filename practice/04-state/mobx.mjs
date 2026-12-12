import {makeAutoObservable,reaction} from 'mobx';
import {verify,clamp} from './spec.mjs';

class Cart {
  count=0;
  constructor(){ makeAutoObservable(this); }
  adjust(n){this.count=clamp(this.count+n);}
  get cents(){return this.count*1200;}
}
const cart=new Cart();
verify('MobX',()=>cart.count,n=>cart.adjust(n),
  fn=>reaction(()=>cart.cents,fn));
