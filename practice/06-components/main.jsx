import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button as AntButton, ConfigProvider} from 'antd';
import MuiButton from '@mui/material/Button';
import {createTheme,ThemeProvider} from '@mui/material/styles';

const color='#006455';
const theme=createTheme({palette:{primary:{main:color}}});

function App(){
  const [count,setCount]=useState(0);
  const [busy,setBusy]=useState(false);
  const disabled=busy||count>=2;
  function add(){
    if(disabled)return;
    setBusy(true);
    setTimeout(()=>{setCount(n=>Math.min(2,n+1));setBusy(false)},400);
  }
  return <main>
    <h1>同一份库存，两种按钮</h1>
    <ConfigProvider theme={{token:{colorPrimary:color}}}>
      <AntButton type="primary" disabled={disabled} loading={busy} onClick={add}>Ant 借阅</AntButton>
    </ConfigProvider>
    <ThemeProvider theme={theme}>
      <MuiButton variant="contained" disabled={disabled} onClick={add}>MUI 借阅</MuiButton>
    </ThemeProvider>
    <p role="status">{busy?'处理中':'已借 '+count+' 本'}</p>
  </main>;
}
createRoot(document.querySelector('#app')).render(<App/>);
