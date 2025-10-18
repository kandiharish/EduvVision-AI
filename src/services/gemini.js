const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

export const generateEducationalContent = async (topic) => {
  try {
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`;

    const prompt = `Create educational content for the topic: "${topic}"

Please provide:
1. A concise 45-60 second video script (educational narration)
2. 5 key visual descriptions for slides (one sentence each)
3. Study notes (5 bullet points)
4. 5 multiple-choice quiz questions with 4 options each and correct answers

Format your response as JSON:
{
  "script": "...",
  "visuals": ["visual 1", "visual 2", ...],
  "notes": ["note 1", "note 2", ...],
  "quiz": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct": 0
    }
  ]
}`;

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('API Error:', errorData);
      throw new Error(`API Error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    
    console.log('AI Response:', text);
    
    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Failed to parse AI response');
  } catch (error) {
    console.error('Error generating content:', error);
    throw error;
  }
};
