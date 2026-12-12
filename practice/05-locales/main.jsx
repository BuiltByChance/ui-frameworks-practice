import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import i18next from 'i18next';
import {IntlProvider, FormattedMessage, FormattedNumber} from 'react-intl';

const messages={
  zh:{cart:'已选 {n} 本书'},
  en:{cart:'{n, plural, one {# book selected} other {# books selected}}'}
};
const i18n=i18next.createInstance();
async function init(){
  await i18n.init({lng:'zh',fallbackLng:'en',resources:{
    zh:{translation:{book_other:'已选 {{count}} 本书'}},
    en:{translation:{book_one:'{{count}} book selected',book_other:'{{count}} books selected'}}
  }});
  createRoot(document.querySelector('#app')).render(<App/>);
}
function App(){
  const [lang,setLang]=useState('zh');
  const [n,setN]=useState(1);
  const locale=lang==='zh'?'zh-CN':'en-US';
  const t=i18n.getFixedT(lang);
  return <IntlProvider locale={locale} messages={messages[lang]}>
    <main>
      <h1>i18n</h1>
      <button onClick={()=>setLang(lang==='zh'?'en':'zh')}>中 / EN</button>
      <button onClick={()=>setN((n+1)%3)}>0 → 1 → 2</button>
      <p id="a">{t('book',{count:n})}</p>
      <p id="b"><FormattedMessage id="cart" values={{n}}/></p>
      <output><FormattedNumber value={n*1250/100} style="currency" currency="CNY"/></output>
    </main>
  </IntlProvider>;
}
init();
