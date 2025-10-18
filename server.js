const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const DID_API_KEY = 'a2FuZGloYXJpc2gyMDA1QGdtYWlsLmNvbQ:ZMGZy4Flq66VGyNab_wOc'; // REPLACE THIS
const [username, password] = DID_API_KEY.split(':');
const BASE_URL = 'https://api.d-id.com';

console.log('🔑 Using D-ID API Key parts:', { 
  hasUsername: !!username, 
  hasPassword: !!password 
});

// Create video endpoint
app.post('/api/create-video', async (req, res) => {
  try {
    const { script } = req.body;
    console.log('📝 Received script (length):', script.length);
    
    const authString = `${username}:${password}`;
    const base64Auth = Buffer.from(authString).toString('base64');
    
    console.log('🚀 Sending request to D-ID API...');
    
    const response = await fetch(`${BASE_URL}/talks`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${base64Auth}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        script: {
          type: 'text',
          input: script,
          provider: {
            type: 'microsoft',
            voice_id: 'en-US-JennyNeural'
          }
        },
        source_url: 'https://create-images-results.d-id.com/DefaultPresenters/Noelle_f/image.jpeg',
        config: {
          stitch: true
        }
      })
    });

    const responseText = await response.text();
    console.log('📥 D-ID Response Status:', response.status);
    console.log('📥 D-ID Response Body:', responseText);

    if (!response.ok) {
      throw new Error(`D-ID API Error (${response.status}): ${responseText}`);
    }

    const data = JSON.parse(responseText);
    console.log('✅ Video creation started! ID:', data.id);
    res.json(data);
    
  } catch (error) {
    console.error('❌ Error in create-video:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get video status endpoint
app.get('/api/video-status/:id', async (req, res) => {
  try {
    const videoId = req.params.id;
    console.log(`🔍 Checking status for video: ${videoId}`);
    
    const authString = `${username}:${password}`;
    const base64Auth = Buffer.from(authString).toString('base64');
    
    const response = await fetch(`${BASE_URL}/talks/${videoId}`, {
      headers: {
        'Authorization': `Basic ${base64Auth}`,
        'Accept': 'application/json'
      }
    });

    const responseText = await response.text();
    console.log('📥 Status Response:', responseText);

    const data = JSON.parse(responseText);
    res.json(data);
    
  } catch (error) {
    console.error('❌ Error in video-status:', error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n✅ D-ID Proxy Server running on http://localhost:${PORT}`);
  console.log(`📡 Ready to receive requests!\n`);
});
