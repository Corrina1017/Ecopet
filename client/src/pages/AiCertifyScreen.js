// client/src/pages/AiCertifyScreen.js --- [嚴格分級版：綠色自動/黃色手動]

import React, { useRef, useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import axios from 'axios'; 
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL;
const USER_ID = 'testUser123'; 

// --- [1. 物品定義] ---
// type: 'eco' (綠色，自動加分)
// type: 'neutral' (黃色，需手動確認)
const itemDatabase = {
    // 🟩 綠色：明確的環保餐具
    'cup': { name: '環保杯', icon: '☕️', type: 'eco' },
    'mug': { name: '馬克杯', icon: '☕️', type: 'eco' },
    'bowl': { name: '環保碗', icon: '🥣', type: 'eco' },
    
    // 🟨 黃色：可能是塑膠，也可能是環保，需確認
    'bottle': { name: '瓶子', icon: '💧', type: 'neutral' },
    'person': { name: '人物', icon: '🚶', type: 'neutral' }, // 可能是搭車，也可能只是路人
    'backpack': { name: '背包', icon: '🎒', type: 'neutral' },
    'handbag': { name: '提袋', icon: '👜', type: 'neutral' },
    'cell phone': { name: '手機', icon: '📱', type: 'neutral' },
};

function AiCertifyScreen() {
    const videoRef = useRef(null); 
    const canvasRef = useRef(null);
    const requestRef = useRef(null); 
    
    const [model, setModel] = useState(null);
    const [message, setMessage] = useState('✨ AI 智能相機準備中... ✨');
    const [stream, setStream] = useState(null);
    
    // 當前畫面中「最重要」的物品
    const [targetItem, setTargetItem] = useState(null);
    const [isSnapped, setIsSnapped] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const loadModel = async () => {
            await tf.ready();
            try {
                const loadedModel = await cocoSsd.load();
                setModel(loadedModel);
                setMessage('AI 準備就緒！請開啟相機');
            } catch (error) {
                console.error("AI Error:", error);
                setMessage('AI 模型載入失敗');
            }
        };
        loadModel();
    }, []);

    useEffect(() => { return () => stopCamera(); }, []);

    const startCamera = async () => {
        if (!model) return;
        setMessage('🔍 搜尋環保物品中...');
        setIsSnapped(false);
        setTargetItem(null);
        
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: "environment" } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play();
                    detectFrame();
                };
            }
            setStream(mediaStream); 
        } catch (err) {
            setMessage('無法開啟相機 🚫');
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        if (requestRef.current) {
            cancelAnimationFrame(requestRef.current);
        }
    };

    const detectFrame = async () => {
        if (!videoRef.current || videoRef.current.readyState < 3 || videoRef.current.paused) return;

        const predictions = await model.detect(videoRef.current);
        
        // 1. 繪圖 (綠色/黃色)
        drawPredictions(predictions); 

        // 2. 找目標
        // 優先找 'eco' (綠色)，沒有才找 'neutral' (黃色)
        const ecoFound = predictions.find(p => itemDatabase[p.class]?.type === 'eco' && p.score > 0.6);
        const neutralFound = predictions.find(p => itemDatabase[p.class]?.type === 'neutral' && p.score > 0.6);

        if (ecoFound) {
            // 🟩 綠色物品：直接鎖定
            const info = itemDatabase[ecoFound.class];
            setTargetItem({ ...info, class: ecoFound.class });
            setMessage(`✨ 發現「${info.name}」！ (可自動認證)`);
            // 這裡可以選擇要不要「自動抓拍」，目前設為手動按比較有感，或者您可以解開下面這行
            // handleSnap(info); 
        } else if (neutralFound) {
            // 🟨 黃色物品：提示但不鎖定 (需要用戶判斷)
            const info = itemDatabase[neutralFound.class];
            setTargetItem({ ...info, class: neutralFound.class });
            setMessage(`👀 偵測到「${info.name}」... 是環保用品嗎？`);
        } else {
            setTargetItem(null);
            if (predictions.length > 0) {
                // 偵測到雜物
                setMessage(`🔍 搜尋中... (看到 ${predictions[0].class})`);
            } else {
                setMessage('🔍 搜尋環保物品中...');
            }
        }

        requestRef.current = requestAnimationFrame(detectFrame);
    };

    const drawPredictions = (predictions) => {
        if (!canvasRef.current || !videoRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.videoWidth > 0 && video.videoHeight > 0) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        predictions.forEach(prediction => {
            const [x, y, width, height] = prediction.bbox;
            const itemInfo = itemDatabase[prediction.class];
            
            // --- [顏色邏輯] ---
            // 沒定義的雜物 -> 灰色
            // neutral (瓶子/人) -> 黃色
            // eco (杯子/碗) -> 綠色
            let color = '#ccc'; // 預設灰
            if (itemInfo) {
                color = itemInfo.type === 'eco' ? '#00E676' : '#FFD600'; // 綠 : 黃
            }

            ctx.strokeStyle = color;
            ctx.lineWidth = 4;
            ctx.strokeRect(x, y, width, height);
            
            // 文字標籤
            ctx.fillStyle = color;
            const text = itemInfo ? itemInfo.name : prediction.class;
            const textWidth = ctx.measureText(text).width;
            ctx.fillRect(x, y > 25 ? y - 25 : 0, textWidth + 10, 25);
            
            ctx.fillStyle = '#000';
            ctx.font = 'bold 18px Arial';
            ctx.fillText(text, x + 5, y > 25 ? y - 7 : 18);
        });
    };

    const handleSnap = async (overrideItem = null) => {
        // 如果傳入 overrideItem (自動抓拍用)，就用它；否則用當前鎖定的 targetItem
        const itemToSnap = overrideItem || targetItem;
        if (!itemToSnap) return; 

        videoRef.current.pause(); 
        setIsSnapped(true);

        // 根據類型給予不同鼓勵
        if (itemToSnap.type === 'eco') {
            setMessage(`🎉 太棒了！確認使用「${itemToSnap.name}」！`);
        } else {
            // 黃色物品，我們假設用戶按下快門就是確認它是環保的
            setMessage(`👍 好的！確認將「${itemToSnap.name}」標記為環保行動！`);
        }

        try {
            const response = await axios.post(`${API_URL}/log`, { 
                userId: USER_ID,
                actionName: `AI認證: ${itemToSnap.name}`,
                isAiCertify: true // 只要通過這裡，都算 AI 加分
            });
            const { addedXp } = response.data;

            setTimeout(() => {
                setMessage(`萌寵獲得 ${addedXp} XP！`);
                setTimeout(() => {
                    stopCamera();
                    navigate('/', { state: { successMessage: `AI 認證成功！ XP +${addedXp}` } });
                }, 1500);
            }, 1000);

        } catch (error) {
            console.error(error);
            setMessage("連線失敗");
            videoRef.current.play(); 
            setIsSnapped(false);
            detectFrame(); 
        }
    };

    return (
        <div className="page-content" style={{ backgroundColor: '#e8f5e9', minHeight: '100vh' }}>
            <h1 style={{ color: '#2e7d32', margin: '15px 0' }}>📸 AI 環保相機</h1>
            
            <div style={{ 
                backgroundColor: 'white', 
                padding: '10px 20px', 
                borderRadius: '50px', 
                display: 'inline-block',
                marginBottom: '15px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                color: targetItem?.type === 'eco' ? '#2e7d32' : targetItem?.type === 'neutral' ? '#fbc02d' : '#666',
                fontWeight: 'bold'
            }}>
                {message}
            </div>

            <div style={{ position: 'relative', width: 'fit-content', margin: '0 auto' }}>
                <video 
                    ref={videoRef} 
                    style={{ 
                        width: '100%', maxWidth: '500px', borderRadius: '20px',
                        border: targetItem?.type === 'eco' ? '5px solid #00e676' : targetItem?.type === 'neutral' ? '5px solid #FFD600' : '5px solid #ccc',
                        transition: 'border-color 0.3s'
                    }} 
                    playsInline muted autoPlay 
                />
                <canvas 
                    ref={canvasRef} 
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} 
                />
            </div>

            <div style={{ position: 'fixed', bottom: '80px', left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: '20px' }}>
                {!stream ? (
                    <button 
                        onClick={startCamera}
                        disabled={!model}
                        style={{
                            padding: '15px 40px', fontSize: '1.2rem', borderRadius: '50px', border: 'none',
                            backgroundColor: model ? '#2e7d32' : '#ccc', color: 'white',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.3)', cursor: 'pointer'
                        }}
                    >
                        {model ? "開啟相機" : "AI 暖機中..."}
                    </button>
                ) : !isSnapped ? (
                    <>
                        <button 
                            onClick={() => { stopCamera(); setMessage('已取消'); }}
                            style={{ width: '50px', height: '50px', borderRadius: '50%', border: 'none', backgroundColor: '#ef5350', color: 'white', fontWeight: 'bold' }}
                        >
                            X
                        </button>
                        
                        {/* 快門按鈕：根據物品類型變色 */}
                        <button 
                            onClick={() => handleSnap()}
                            disabled={!targetItem} 
                            style={{
                                width: '80px', height: '80px', borderRadius: '50%',
                                border: '5px solid white',
                                // 綠色=環保, 黃色=待確認, 灰色=不可按
                                backgroundColor: targetItem?.type === 'eco' ? '#00e676' : targetItem?.type === 'neutral' ? '#FFD600' : '#ccc',
                                boxShadow: '0 0 0 5px rgba(0,0,0,0.1)',
                                transition: 'all 0.3s',
                                transform: targetItem ? 'scale(1.1)' : 'scale(1)',
                                cursor: targetItem ? 'pointer' : 'not-allowed'
                            }}
                        >
                            <span style={{ fontSize: '30px' }}>📸</span>
                        </button>
                    </>
                ) : (
                    <div style={{ color: '#2e7d32', fontWeight: 'bold' }}>處理中...</div>
                )}
            </div>
        </div>
    );
}

export default AiCertifyScreen;