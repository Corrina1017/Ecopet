// server/server.js --- [新版本]

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// --- 中介軟體 (Middleware) ---
app.use(cors());
app.use(express.json());

// --- API 路由 ---
app.use('/api/pet', require('./routes/pet')); 

// --- [關鍵修改]：先連線資料庫，再啟動伺服器 ---

console.log("正在嘗試連接 MongoDB Atlas...");
console.log("您的連線字串 (MONGO_URI) 是:", MONGO_URI); // 幫您檢查 .env

if (!MONGO_URI) {
    throw new Error("錯誤：找不到 MONGO_URI。請檢查您的 .env 檔案！");
}

mongoose.connect(MONGO_URI)
    .then(() => {
        // [成功！] 只有在資料庫連接成功後，才啟動伺服器
        console.log("MongoDB Atlas 雲端資料庫已連接！");
        
        app.listen(PORT, () => {
            console.log(`後端伺服器已啟動，正在 http://localhost:${PORT} 上運行`);
        });
    })
    .catch(err => {
        // [失敗！] 如果連接失敗，印出詳細錯誤，並且不啟動伺服器
        console.error("!!!!!!!!!!!! MongoDB 連接失敗 !!!!!!!!!!!!");
        console.error(err);
        process.exit(1); // 結束程式
    });