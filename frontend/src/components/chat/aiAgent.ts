import { executeTool } from './toolService';

export const AI_API_BASE = import.meta.env.VITE_AI_API_URL || "http://127.0.0.1:8000";

export interface ChatMessage {
  role: 'user' | 'model' | 'function';
  parts: any[];
}

export async function sendChatMessage(
  messages: ChatMessage[],
  userMessageText: string,
  callbacks: {
    trackOrder: (id: string) => string;
    cancelOrder: (id: string) => string;
    recommendProducts: (cat?: string, query?: string) => string;
    getMandiPrices: (city: string, veg?: string) => string;
    addToCart: (id: number, qty: number) => string;
    handoffToFarmer: (farmerId: number) => string;
  },
  file?: File | null,
  sessionContext?: any,
  signal?: AbortSignal
): Promise<ChatMessage[]> {
  try {
    const formData = new FormData();
    formData.append('message', userMessageText);
    formData.append('history', JSON.stringify(messages.map(msg => ({
      role: msg.role === 'model' ? 'assistant' : 'user',
      content: msg.parts.find(p => p.text)?.text || ""
    }))));
    if (file) {
      formData.append('file', file);
    }
    if (sessionContext) {
      formData.append('session_context_raw', JSON.stringify(sessionContext));
    }

    const response = await fetch(AI_API_BASE + '/chat', {
      method: 'POST',
      body: formData,
      signal
    });

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    const replyText = data.reply || data.response || "No reply received.";

    // Support server-side action triggers on client (e.g. adding items to cart)
    if (data.action) {
      const { name, args } = data.action;
      await executeTool(name, args, callbacks);
    }

    // Convert messages to compliant ChatMessage structure and return
    return [
      ...messages,
      {
        role: 'user',
        parts: [{ text: userMessageText }]
      },
      {
        role: 'model',
        parts: [{ text: replyText }]
      }
    ];
  } catch (err: any) {
    console.error("Local FastAPI Connection Error:", err);
    throw new Error(`Could not connect to the Farms to House AI backend server at http://127.0.0.1:8000/chat. Please ensure your local FastAPI server is running. (${err.message || err})`);
  }
}

