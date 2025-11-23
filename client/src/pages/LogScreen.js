// client/src/pages/LogScreen.js --- [邏輯修正版]

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL;
const USER_ID = 'testUser123';

const greenActions = [
    { name: "☕️ 自帶環保杯", color: "#efebe9", text: "#5d4037" },
    { name: "🥢 自帶環保餐具", color: "#fff3e0", text: "#e65100" },
    { name: "🛍️ 自備購物袋", color: "#e8f5e9", text: "#2e7d32" },
    { name: "🚌 搭乘大眾運輸", color: "#e3f2fd", text: "#1565c0" },
    { name: "💡 隨手關燈", color: "#fffde7", text: "#f9a825" },
    { name: "♻️ 落實回收", color: "#e0f2f1", text: "#00695c" }
];

function LogScreen() {
    const [message, setMessage] = useState('今天做了什麼好事呢？');
    const [comment, setComment] = useState(''); 
    const navigate = useNavigate();

    const submitLog = (actionName, commentToSend) => {
        setMessage(`正在紀錄中...`);
        
        axios.post(`${API_URL}/log`, { 
            userId: USER_ID,
            actionName: actionName,
            isAiCertify: false, // 預設 false，後端會自己檢查留言關鍵字
            userComment: commentToSend // 這裡傳入參數，而不是直接用 state
        })
        .then(response => {
            const { addedHealth, textAiSuccess, isPerfectDay } = response.data;
            
            let successMsg = "";
            
            if (isPerfectDay) {
                successMsg = `🌟 太棒了！達成今日循環！(進化進度 +1)`;
            } else if (textAiSuccess) {
                // 這是 AI 留言成功的訊息
                successMsg = `🎉 AI 偵測到環保關鍵字！獎勵加倍！(健康度 +${addedHealth}%)`;
            } else {
                // 這是普通按鈕的訊息
                successMsg = `✨ 簽到成功！萌寵健康度 +${addedHealth}%`;
            }
            
            setMessage(successMsg);
            
            setTimeout(() => {
                navigate('/', { state: { successMessage: successMsg } });
            }, 1500);
        })
        .catch(error => {
            console.error("失敗:", error);
            setMessage("連線錯誤，請稍後再試");
        });
    };

    // [修正] 按下「按鈕」時，不要傳送留言框裡的字，以免被誤判
    const handleButtonClick = (action) => {
        submitLog(action.name, ""); // 傳送空字串
    };

    // 按下「留言送出」時
    const handleCommentSubmit = () => {
        if (!comment.trim()) {
            setMessage("請先輸入文字喔！");
            return;
        }
        submitLog("文字留言", comment); // 傳送留言
    };

    return (
        <div className="page-content" style={{ backgroundColor: '#fffbf0' }}> 
            <h1 style={{ color: '#ff8a65', marginBottom: '5px' }}>📝 每日簽到</h1>
            <p style={{ color: '#8d6e63', fontWeight: 'bold', minHeight: '25px' }}>{message}</p>

            {/* 留言區塊 */}
            <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '20px', 
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                marginBottom: '25px',
                border: '1px solid #ffe0b2'
            }}>
                <p style={{fontSize: '0.9rem', color: '#aaa', marginBottom: '10px', textAlign: 'left'}}>
                    ✍️ <b>AI 心情日記：</b> (輸入「走路、公車」等關鍵字可獲 <span style={{color:'#ff9800', fontWeight:'bold'}}>+50%</span> 獎勵！)
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <input 
                        type="text" 
                        placeholder="例如：今天天氣很好，我走路去上班..." 
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '15px',
                            border: '2px solid #ffe0b2',
                            outline: 'none',
                            fontSize: '1rem'
                        }}
                    />
                    <button 
                        onClick={handleCommentSubmit}
                        style={{
                            padding: '0 20px',
                            backgroundColor: '#ffb74d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '15px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                        }}
                    >
                        送出
                    </button>
                </div>
            </div>

            {/* 快速按鈕區 */}
            <p style={{ color: '#8d6e63', marginBottom: '10px' }}>
                快速簽到 (<span style={{color:'#ff9800'}}>+34%</span>)：
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', maxWidth: '500px', margin: '0 auto' }}>
                {greenActions.map(action => (
                    <button 
                        key={action.name} 
                        onClick={() => handleButtonClick(action)} 
                        style={{
                            padding: '15px',
                            fontSize: '1rem',
                            backgroundColor: action.color,
                            color: action.text,
                            border: 'none',
                            borderRadius: '20px',
                            boxShadow: '0 4px 0px rgba(0,0,0,0.05)',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            transition: 'transform 0.1s'
                        }}
                        onMouseDown={(e) => e.target.style.transform = 'scale(0.95)'}
                        onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
                    >
                        {action.name}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default LogScreen;
