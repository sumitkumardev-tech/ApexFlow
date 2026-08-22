import { GoogleGenAI } from '@google/genai';

export async function askApexAIStream(prompt, userApiKey, conversationHistory = [], onChunk) {
  const activeKey = (userApiKey && userApiKey.trim()) || import.meta.env.VITE_GEMINI_API_KEY;

  if (!activeKey) {
    throw new Error('API Key missing. Please check .env.local file.');
  }

  const ai = new GoogleGenAI({ apiKey: activeKey });

  // Only keep the last 4 messages to reduce payload lag
  const trimmedHistory = conversationHistory.slice(-4).map((msg) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  const formattedContents = [
    {
      role: 'user',
      parts: [
        {
          text: 'You are Apex AI, an ultra-fast, concise coding and productivity assistant. Keep answers direct and snappy.'
        }
      ]
    },
    ...trimmedHistory,
    {
      role: 'user',
      parts: [{ text: prompt }]
    }
  ];

  const responseStream = await ai.models.generateContentStream({
    model: 'gemini-3.6-flash',
    contents: formattedContents,
    config: {
      temperature: 0.7,
      maxOutputTokens: 1024,
    }
  });

  let fullText = '';
  for await (const chunk of responseStream) {
    const chunkText = chunk.text;
    fullText += chunkText;
    if (onChunk) {
      onChunk(fullText);
    }
  }

  return fullText;
}