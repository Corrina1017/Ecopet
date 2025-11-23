// client/src/pages/PetScreen.js --- [XP 累積顯示版]

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL;
const USER_ID = 'testUser123'; 

function PetScreen({ setGlobalMessage }) {
    const [pet, setPet] = useState(null);
    const location = useLocation();

    const fetchPetData = () => {
        axios.get(`${API_URL}/${USER_ID}`)
            .then(response => {
                setPet(response.data);
            })
            .catch(console.error);
    };

    useEffect(() => { fetchPetData(); }, []);

    useEffect(() => {
        if (location.state && location.state.successMessage) {
            setGlobalMessage(location.state.successMessage);
            const timer = setTimeout(() => setGlobalMessage(''), 3000);
            fetchPetData(); 
            return () => clearTimeout(timer);
        }
    }, [location.state, setGlobalMessage]);

    const handleReset = async () => {
        if (window.confirm("確定要重置回 Level 1 嗎？")) {
            await axios.post(`${API_URL}/reset/${USER_ID}`);
            fetchPetData();
        }
    };

    if (!pet) return <div className="page-content">讀取萌寵中...</div>;

    const getPetImage = (level) => {
        const evolutionPath = [
            175, 172, 25, 26, 133, 134, 135, 136, 1, 2, 3, 4, 5, 6, 7, 8, 9, 143, 149, 150, 151
        ];
        let index = level - 1;
        if (index >= evolutionPath.length) index = evolutionPath.length - 1;
        const pokemonId = evolutionPath[index];
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;
    };

    const getHealthStyle = (health) => {
        if (health < 30) return { filter: 'grayscale(100%) opacity(0.6)' }; 
        if (health < 100) return { filter: 'sepia(50%)' };
        return { filter: 'none', animation: 'bounce 2s infinite' }; 
    };

    const getMoodEmoji = (health) => {
        if (health < 30) return "😭 (我餓了...)";
        if (health < 100) return "🙂 (再加油一點!)";
        return "🥰 (能量滿滿!)";
    };

    return (
        <div className="page-content" style={{ background: 'linear-gradient(180deg, #e0f7fa 0%, #ffffff 100%)' }}>
            <div style={{ marginTop: '20px' }}>
                <h1 style={{ color: '#00796b', margin: 0 }}>{pet.petName}</h1>
                <p style={{ color: '#555', fontSize: '0.9rem' }}>Level {pet.level} 的環保小尖兵</p>
            </div>

            <div style={{ position: 'relative', height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img 
                    src={getPetImage(pet.level)} 
                    alt="Pet"
                    className="pet-image"
                    style={{ 
                        ...getHealthStyle(pet.health), 
                        width: '250px', 
                        transition: 'all 0.5s ease' 
                    }} 
                />
                <div style={{
                    position: 'absolute', top: '20px', right: '20px',
                    background: 'white', padding: '10px', borderRadius: '15px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    fontSize: '0.9rem'
                }}>
                    {getMoodEmoji(pet.health)}
                </div>
            </div>

            <div style={{ width: '80%', margin: '0 auto', paddingBottom: '20px' }}>
                
                {/* 1. 健康度 */}
                <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '0.9rem', color: '#d32f2f', fontWeight: 'bold' }}>
                            ❤️ 今日健康度 (上限 100%)
                        </span>
                        <span style={{ fontSize: '0.9rem', color: '#d32f2f', fontWeight: 'bold' }}>
                            {pet.health}%
                        </span>
                    </div>
                    <div style={{ width: '100%', height: '15px', background: '#ffcdd2', borderRadius: '10px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)' }}>
                        <div style={{ 
                            width: `${pet.health}%`, 
                            height: '100%', 
                            background: 'linear-gradient(90deg, #ff8a80, #e53935)', 
                            transition: 'width 0.5s ease-in-out' 
                        }}></div>
                    </div>
                </div>

                {/* 2. 進化進度 */}
                <div style={{ textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '0.9rem', color: '#1976d2', fontWeight: 'bold' }}>
                            ✨ 進化能量 (XP)
                        </span>
                        <span style={{ fontSize: '0.9rem', color: '#1976d2', fontWeight: 'bold' }}>
                            {pet.xp} / 100
                        </span>
                    </div>
                    <div style={{ width: '100%', height: '15px', background: '#bbdefb', borderRadius: '10px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)' }}>
                        <div style={{ 
                            width: `${pet.xp}%`, 
                            height: '100%', 
                            background: 'linear-gradient(90deg, #64b5f6, #1976d2)', 
                            transition: 'width 0.5s ease-in-out' 
                        }}></div>
                    </div>
                    <small style={{ color: '#888', display: 'block', marginTop: '5px' }}>
                        每做一次環保 +10 XP，集滿 100 XP 就進化！
                    </small>
                </div>

                <button onClick={handleReset} style={{ marginTop: '30px', padding: '10px', background: '#999', color: 'white', border:'none', borderRadius: '5px' }}>
                    重置回 Level 1 (測試用)
                </button>
            </div>
        </div>
    );
}

export default PetScreen;