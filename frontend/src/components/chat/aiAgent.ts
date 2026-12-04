import { executeTool } from './toolService';

export const AI_API_BASE = (import.meta.env.VITE_AI_API_URL || '').replace(/\/$/, '');

export interface ChatMessage {
  role: 'user' | 'model' | 'function';
  parts: any[];
}

function localFarmReply(text: string, callbacks: {
  trackOrder: (id: string) => string;
  cancelOrder: (id: string) => string;
  recommendProducts: (cat?: string, query?: string) => string;
  getMandiPrices: (city: string, veg?: string) => string;
  addToCart: (id: number, qty: number) => string;
  handoffToFarmer: (farmerId: number) => string;
}): string {
  const q = text.toLowerCase();
  const orderId = q.match(/(?:order\s*#?\s*)(\d{3,})/)?.[1];
  if (orderId && /track|status|where/.test(q)) return callbacks.trackOrder(orderId);
  if (orderId && /cancel/.test(q)) return callbacks.cancelOrder(orderId);

  const city = ['bengaluru', 'mumbai', 'pune', 'delhi', 'hyderabad', 'chennai', 'ahmedabad', 'kolkata'].find(c => q.includes(c));
  if (city && /price|mandi|rate/.test(q)) return callbacks.getMandiPrices(city[0].toUpperCase() + city.slice(1));

  const produce = ['tomato', 'onion', 'potato', 'carrot', 'spinach', 'cabbage', 'broccoli', 'cucumber', 'brinjal', 'egg', 'milk', 'strawberr'].find(item => q.includes(item));
  if (/add|buy|order/.test(q) && produce) {
    const productList = callbacks.recommendProducts(undefined, produce);
    const id = productList.match(/\[ID:\s*(\d+)\]/i)?.[1];
    const qty = Number(q.match(/\b(\d+)\b/)?.[1] || 1);
    if (id) return callbacks.addToCart(Number(id), Math.max(1, qty));
    return `I couldn't find ${produce} in the current catalog. ${productList}`;
  }
  if (/farmer|farm|grower/.test(q) && /contact|talk|chat/.test(q)) {
    return 'I can connect you to a grower from a farm listing. Open Farms and choose “Chat with farmer” on the farm you want.';
  }
  if (/suggest|recommend|best|vegetable|veggie|produce/.test(q)) {
    return `Here are fresh options from the current catalog:\n${callbacks.recommendProducts()}`;
  }
  if (/help|deliver|payment|organic|return|refund/.test(q)) {
    return 'Farm2U connects you with local growers. I can suggest produce, show available catalog items, help track an order (ask “track order 1001”), or add a listed item to your basket. Ask me about a vegetable or farm to get started.';
  }
  return `I can help with Farm2U products and orders. Try “suggest vegetables”, “add 2 kg tomatoes to my cart”, or “track order 1001”.\n\nAvailable now:\n${callbacks.recommendProducts()}`;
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
  if (!AI_API_BASE) {
    const replyText = localFarmReply(userMessageText, callbacks);
    return [...messages, { role: 'user', parts: [{ text: userMessageText }] }, { role: 'model', parts: [{ text: replyText }] }];
  }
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
    console.error("Farm2U AI service connection error:", err);
    const replyText = localFarmReply(userMessageText, callbacks);
    return [...messages, { role: 'user', parts: [{ text: userMessageText }] }, { role: 'model', parts: [{ text: `${replyText}\n\n(Using Farm2U's built-in assistant because the AI service is temporarily unavailable.)` }] }];
  }
}

