// server/models/petModel.js --- [2D 萌寵版]
const mongoose = require('mongoose');

const petProfileSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    petName: { type: String, default: "EcoPet" },
    
    // 遊戲數值
    xp: { type: Number, default: 0 },      // 累積進度 (滿 100 升級)
    level: { type: Number, default: 1 },   // 寵物等級
    health: { type: Number, default: 0 },  // 當日健康度 (每日歸零)
    
    // 時間紀錄
    lastActivityTimestamp: { type: Date, default: Date.now },
    lastHealthResetDate: { type: String, default: "" },
    lastPerfectHealthDate: { type: String, default: "" } 
    // (移除了 forestLayout)
});

module.exports = mongoose.model('PetProfile', petProfileSchema);