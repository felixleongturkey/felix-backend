const express = require('express');
const cors = require('cors');
const app = express();

// 允許你的前端網站來連線 (跨域請求)
app.use(cors());
// 允許接收大型圖片和 PDF (上限 50MB)
app.use(express.json({ limit: '50mb' }));

app.post('/solve', async (req, res) => {
    try {
        const body = req.body;
        // 🔑 鑰匙一樣會鎖在 Render 的保險箱裡
        const apiKey = process.env.GEMINI_API_KEY;

        const requestBody = {
            contents: [{
                parts: [
                    { text: body.promptText },
                    { inline_data: { mime_type: body.mimeType, data: body.base64Data } }
                ]
            }]
        };

        // 這個伺服器沒有 30 秒限制，會乖乖等 Google 算完
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        
        if (!response.ok) {
            return res.status(response.status).json(data);
        }
        res.json(data);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`伺服器成功啟動，正在監聽 Port ${PORT}`);
});