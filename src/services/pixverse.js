const PROXY_URL = 'http://localhost:3001';

export const generatePixVerseVideo = async (prompt) => {
  try {
    // Step 1: Create video generation task
    const response = await fetch(`${PROXY_URL}/api/generate-video`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      throw new Error(`PixVerse API Error: ${response.status}`);
    }

    const data = await response.json();
    const videoId = data.Resp.video_id;
    
    // Step 2: Poll for completion
    return await pollVideoStatus(videoId);
    
  } catch (error) {
    console.error('Error generating PixVerse video:', error);
    throw error;
  }
};

const pollVideoStatus = async (videoId) => {
  const maxAttempts = 40;
  let attempts = 0;
  
  while (attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const response = await fetch(`${PROXY_URL}/api/video-status/${videoId}`);
    const data = await response.json();
    
    if (data.Resp.status === 2) { // Completed
      return data.Resp.url;
    } else if (data.Resp.status === 3) { // Failed
      throw new Error('Video generation failed');
    }
    
    attempts++;
  }
  
  throw new Error('Video generation timeout');
};
