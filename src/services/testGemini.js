import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

export const testApiKey = async () => {
  try {
    console.log('Testing API Key:', API_KEY);

    const genAI = new GoogleGenerativeAI(API_KEY);

    // List available models
    const { models } = await genAI.listModels();
    console.log('Available models:', models.map(model => model.name));

    // Choose an available model that supports generateContent
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' }); // Replace 'gemini-pro' with an available model

    const result = await model.generateContent('Say hello');
    const response = result.response;
    const text = response.text();

    console.log('✅ API Key is VALID! Response:', text);
    return true;
  } catch (error) {
    console.error('❌ API Key is INVALID! Error:', error.message);
    return false;
  }

};
