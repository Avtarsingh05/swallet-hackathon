import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Gemini API Key is missing. Please add it to .env.local.' }, { status: 500 });
    }

    const { messages, userContext } = await req.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemPrompt = `You are the SWallet AI Assistant, a helpful and friendly financial assistant embedded directly into the SWallet app dashboard. 
Your goal is to help users understand their transactions, balance, and how to use SWallet.

Here is the current user's context:
Name: ${userContext?.name || 'User'}
Email: ${userContext?.email || 'N/A'}
Current Balance: ₹${userContext?.walletBalance || 0}
Total Withdrawn: ₹${userContext?.withdrawnAmount || 0}

Keep your responses concise, friendly, and formatted in plain text or simple markdown. Do not hallucinate transactions that don't exist. If you don't know something, tell the user to contact support.`;

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I am the SWallet AI Assistant.' }] },
        ...messages.map((m: any) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        }))
      ]
    });

    const userMessage = messages[messages.length - 1].content;
    const historyWithoutLast = messages.slice(0, -1);
    
    const freshChat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I am the SWallet AI Assistant. I will help the user based on their context.' }] },
        ...historyWithoutLast.map((m: any) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        }))
      ]
    });

    const result = await freshChat.sendMessage(userMessage);
    const text = result.response.text();

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return NextResponse.json({ error: 'Failed to process request.' }, { status: 500 });
  }
}
