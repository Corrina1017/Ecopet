// client/src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// 1. 找到 "root" 這個 ID 的釘子
const root = ReactDOM.createRoot(document.getElementById('root'));

// 2. 把我們的 <App /> 海報掛上去
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);