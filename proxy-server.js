const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const PIXVERSE_API_KEY = 'sk-6b79d68b3f65fce3e2f0e7e6bc80f228'; // Replace with your actual key
const BASE_URL = 'https://api.pixverse.ai';

app.post('/api/generate-video', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    // Create video task
    const response = await fetch(`${BASE_URL}/v2/text2video`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PIXVERSE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        aspect_ratio: '16:9',
        duration: 5
      })
    });
    
    const data = await response.json();
    res.json(data);
    
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/video-status/:id', async (req, res) => {
  try {
    const response = await fetch(`${BASE_URL}/v2/video/${req.params.id}`, {
      headers: {
        'Authorization': `Bearer ${PIXVERSE_API_KEY}`,
      }
    });
    
    const data = await response.json();
    res.json(data);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
});
