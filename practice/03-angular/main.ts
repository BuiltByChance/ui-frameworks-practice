import '@angular/compiler';
import {Component,signal,computed,provideZonelessChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import './cart.css';

const initial=[
  {id:'a',name:'设计手册',price:1200,stock:2,qty:1},
  {id:'b',name:'练习册',price:500,stock:3,qty:0}
];

@Component({
  standalone:true,selector:'book-cart',
  template:`
    <main>
      <h1>购书清单</h1>
      @for (item of rows(); track item.id) {
        <article>
          <strong>{{ item.name }}</strong>
          <button [attr.aria-label]="'减少'+item.name"
            [disabled]="item.qty===0" (click)="change(item.id,-1)">−</button>
          <span>{{ item.qty }}</span>
          <button [attr.aria-label]="'增加'+item.name"
            [disabled]="item.qty>=item.stock" (click)="change(item.id,1)">+</button>
        </article>
      } @empty { <p>购物车为空</p> }
      <output>合计 {{ (total()/100).toFixed(2) }} 元</output>
      <button (click)="reset()">重置</button>
    </main>`
})
class Cart {
  readonly rows=signal(initial);
  readonly total=computed(()=>this.rows().reduce((sum,item)=>sum+item.price*item.qty,0));
  change(id:string,step:number){
    this.rows.update(rows=>rows.map(item=>item.id===id
      ? {...item,qty:Math.max(0,Math.min(item.stock,item.qty+step))}
      : item));
  }
  reset(){ this.rows.set(initial); }
}
bootstrapApplication(Cart,{providers:[provideZonelessChangeDetection()]}).catch(console.error);
