const express = require('express');
const router = express.Router();
const PetProfile = require('../models/petModel');

// 取得台灣時間
const getTodayDate = () => {
    const d = new Date();
    d.setHours(d.getHours() + 8); 
    return d.toISOString().split('T')[0];
};

const ecoKeywords = [
    '公車', '捷運', '火車', '高鐵', 'ubike', '走路', '步行', '大眾運輸',
    '環保杯', '水壺', '保溫瓶',
    '環保餐具', '筷子', '叉子', '碗',
    '回收', '分類', '關燈', '省電', '購物袋', '塑膠袋', '素食', '蔬食'
];

// --- API 1: 獲取資料 ---
router.get('/:userId', async (req, res) => {
    try {
        let profile = await PetProfile.findOne({ userId: req.params.userId });
        const today = getTodayDate();

        if (!profile) {
            profile = new PetProfile({ 
                userId: req.params.userId,
                petName: "環保萌寵",
                lastHealthResetDate: today
            });
            await profile.save();
        } else {
            // 懲罰機制：超過 7 天沒活動才降級
            const now = new Date();
            const lastActive = new Date(profile.lastActivityTimestamp);
            const diffDays = Math.ceil(Math.abs(now - lastActive) / (1000 * 60 * 60 * 24));

            if (diffDays > 7) {
                if (profile.level > 1) {
                    profile.level -= 1;
                    profile.xp = 0;
                }
                profile.lastActivityTimestamp = now;
                await profile.save();
            }
        }
        res.json(profile);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- API 2: 執行行動 (進化核心邏輯) ---
router.post('/log', async (req, res) => {
    let { userId, actionName, isAiCertify, userComment } = req.body;
    
    try {
        const profile = await PetProfile.findOne({ userId: userId });
        if (!profile) return res.status(404).json({ message: "找不到用戶" });

        // 1. 文字 AI 判斷
        let textAiSuccess = false;
        if (userComment) {
            const foundKeyword = ecoKeywords.find(k => userComment.includes(k));
            if (foundKeyword) {
                isAiCertify = true;
                textAiSuccess = true;
            }
        }

        // 2. 計算增加量 (AI/關鍵字: 50, 普通按鈕: 34)
        let healthGain = isAiCertify ? 50 : 34;

        // 3. 增加健康度
        profile.health += healthGain;

        let xpGain = 0;
        let isCycleComplete = false; // 是否完成一次 "滿血"

        // --- [關鍵]：健康度滿 100，轉化為進化點數 (XP) ---
        if (profile.health >= 100) {
            xpGain = 10; // 獲得 10 分 (目標 100 分 = 10 次)
            profile.xp += xpGain;
            isCycleComplete = true;

            // 把 100 分換成 XP 後，扣除健康度，讓用戶可以繼續累積下一次
            profile.health = profile.health - 100;
        }

        // --- [關鍵]：XP 滿 100，進化！ ---
        if (profile.xp >= 100) {
            profile.level += 1; // 等級 +1
            profile.xp = 0;     // XP 歸零，開始下一階段的修煉
        }

        profile.lastActivityTimestamp = Date.now();
        await profile.save();

        res.json({ 
            ...profile.toObject(), 
            addedXp: xpGain,
            addedHealth: healthGain,
            textAiSuccess: textAiSuccess,
            isPerfectDay: isCycleComplete
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- API 3: 重置 (測試用) ---
router.post('/reset/:userId', async (req, res) => {
    try {
        await PetProfile.updateOne(
            { userId: req.params.userId }, 
            { $set: { xp: 0, level: 1, health: 0, lastActivityTimestamp: Date.now() } }
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;