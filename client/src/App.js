// client/src/App.js --- [修復版]

import React, { useState } from 'react'; // 1. 記得要引入 useState
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import PetScreen from './pages/PetScreen';
import LogScreen from './pages/LogScreen';
import AiCertifyScreen from './pages/AiCertifyScreen';
import './App.css'; 

function App() {
    // 2. 這裡定義了全域訊息的狀態
    const [globalMessage, setGlobalMessage] = useState('');

    return (
        <BrowserRouter>
            <div className="app-container">
                {/* 3. 顯示綠色提示條 */}
                {globalMessage && (
                    <div style={{ 
                        position: 'fixed', 
                        top: '10px', 
                        left: '50%', 
                        transform: 'translateX(-50%)', 
                        backgroundColor: '#4CAF50', 
                        color: 'white', 
                        padding: '10px 20px', 
                        borderRadius: '5px',
                        zIndex: 1000,
                        boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
                    }}>
                        {globalMessage}
                    </div>
                )}

                <Routes>
                    {/* 🔥 [這裡最重要！] 🔥
                       您必須把 setGlobalMessage 傳進去，
                       不然 PetScreen 就會報錯說 "is not a function"
                    */}
                    <Route 
                        path="/" 
                        element={<PetScreen setGlobalMessage={setGlobalMessage} />} 
                    />
                    
                    <Route path="/log" element={<LogScreen />} />
                    <Route path="/ai" element={<AiCertifyScreen />} />
                </Routes>
            </div>
            
            <nav className="bottom-nav">
                <Link to="/">環保貝</Link>
                <Link to="/log">簽到</Link>
                <Link to="/ai">AI 認證</Link>
            </nav>
        </BrowserRouter>
    );
}

export default App;