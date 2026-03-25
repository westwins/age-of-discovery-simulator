const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// 💡 docker-compose.yml의 environment 변수를 활용하여 연결
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db',
  user: process.env.DB_USER || 'silveruser',
  password: process.env.DB_PASSWORD || 'silverpassword123',
  database: process.env.DB_NAME || 'silverdb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.get('/api/network', async (req, res) => {
  try {
    const [nodes] = await pool.query('SELECT * FROM nodes');
    const [links] = await pool.query('SELECT * FROM links');

    res.json({ nodes, links });
  } catch (error) {
    console.error("DB 로드 실패:", error);
    res.status(500).json({ error: "데이터베이스 쿼리 중 오류가 발생했습니다." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 백엔드 API 서버가 포트 ${PORT}에서 실행 중입니다.`);
});