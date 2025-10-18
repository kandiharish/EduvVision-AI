const PROXY_URL = 'http://localhost:3001';

export const generateDIDVideo = async (script) => {
  try {
    console.log('Creating D-ID video via proxy...');
    
    const response = await fetch(`${PROXY_URL}/api/create-video`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ script })
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    const videoId = data.id;
    console.log('✅ Video creation started! ID:', videoId);
    
    return await pollVideoStatus(videoId);
    
  } catch (error) {
    console.error('Error generating D-ID video:', error);
    throw error;
  }
};

const pollVideoStatus = async (videoId) => {
  const maxAttempts = 60;
  let attempts = 0;
  
  while (attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const response = await fetch(`${PROXY_URL}/api/video-status/${videoId}`);
      const data = await response.json();
      
      console.log(`📹 Video status (${attempts + 1}/60):`, data.status);
      
      if (data.status === 'done') {
        console.log('✅ Video completed!');
        return data.result_url;
      } else if (data.status === 'error') {
        throw new Error('Video generation failed');
      }
      
      attempts++;
    } catch (error) {
      console.error('Polling error:', error);
      attempts++;
    }
  }
  
  throw new Error('Video generation timeout');
};
