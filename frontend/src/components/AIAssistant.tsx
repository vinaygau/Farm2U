import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Leaf, Settings, X, CheckCircle, Carrot, TrendingUp, Truck, Send } from 'lucide-react';

interface AIAssistantProps {
  farmsList: any[];
  detailedFarmsList: any[];
  mandiPrices: { [city: string]: { [veg: string]: number } };
  vegMeta: { [key: string]: { emoji: string; unit: string; name: string } };
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function AIAssistant({
  farmsList,
  detailedFarmsList,
  mandiPrices,
  vegMeta
}: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Welcome! I am your Farm Fresh Direct Assistant. Ask me anything about our products, local farms, Mandi prices, or support!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load API key from env or localStorage
  useEffect(() => {
    const envKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (envKey) {
      setApiKey(envKey);
    } else {
      const storedKey = localStorage.getItem('f2u_gemini_api_key');
      if (storedKey) {
        setApiKey(storedKey);
      }
    }
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSaveKey = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const key = data.get('apiKey') as string;
    if (key.trim()) {
      localStorage.setItem('f2u_gemini_api_key', key.trim());
      setApiKey(key.trim());
      setShowSettings(false);
    }
  };

  const handleClearKey = () => {
    localStorage.removeItem('f2u_gemini_api_key');
    setApiKey('');
    setShowSettings(true);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      // Build context
      const systemPrompt = `You are the friendly, helpful AI Assistant for "Farm Fresh Direct" (Farm2U), an innovative agrotech platform connecting local farmers directly with consumers.

Here is the data context of our store you have access to:

1. PRODUCT CATALOG:
${JSON.stringify(farmsList, null, 2)}

2. DETAILED FARMS (Partner Growers):
${JSON.stringify(detailedFarmsList, null, 2)}

3. MANDI PRICE AVERAGES (computed from currently loaded Agmarknet market records; these are reporting-market averages, not quotes for an entire state):
${JSON.stringify(mandiPrices, null, 2)}

4. MANDI VEGETABLE METADATA:
${JSON.stringify(vegMeta, null, 2)}

OPERATIONAL RULES & FAQ:
- Shipping/Delivery: Free delivery on orders above ₹499. Otherwise, standard shipping applies. Next morning delivery is available for most nearby organic items.
- Payment Methods: Google Pay, PhonePe, Cards, NetBanking, and Cash on Delivery (COD).
- Customer Service: Support is available at support@farmfreshdirect.in or through the help panel.
- B2B Wholesale: Businesses can get special bulk quotes on the Mandi page or the Business tab.
- Farmer Dashboard: Farmers can register crops, monitor IoT soil telemetry, scan crop leaves for diseases, and request micro-finance on the Farmer tab.

YOUR PERSONALITY & BEHAVIOR:
- Be warm, professional, encouraging, and clear.
- Keep your answers relatively short and structured.
- Always recommend products using their exact names from the catalog.
- If asked about mandi prices, use only the loaded Agmarknet records. Identify values as state averages across reporting markets and do not claim retail savings or invent an unavailable rate.
- If a user asks to buy or order something, tell them they can click the "Add +" button on that product's card in the Shop page.
- Do not make up facts. If a product or farm is not in the data, politely say we don't have it listed currently.
`;

      // Stricter API validation: History must begin with a 'user' role turn.
      // We filter out any initial model greetings at the start.
      const firstUserMsgIndex = messages.findIndex(m => m.role === 'user');
      const validHistory = firstUserMsgIndex !== -1 ? messages.slice(firstUserMsgIndex) : [];

      const contents = [
        ...validHistory.map(msg => ({
          role: msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: msg.text }]
        })),
        {
          role: 'user',
          parts: [{ text: userMessage }]
        }
      ];

      let response;
      let apiVersion = 'v1';
      let url = `https://generativelanguage.googleapis.com/${apiVersion}/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          }
        })
      });

      // If stable v1 fails, fallback to v1beta
      if (!response.ok && response.status === 404) {
        apiVersion = 'v1beta';
        url = `https://generativelanguage.googleapis.com/${apiVersion}/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents,
            systemInstruction: {
              parts: [{ text: systemPrompt }]
            }
          })
        });
      }

      if (!response.ok) {
        let errorMsg = response.statusText;
        try {
          const errData = await response.json();
          errorMsg = errData.error?.message || JSON.stringify(errData) || response.statusText;
        } catch (_) {}
        throw new Error(`API Error ${response.status}: ${errorMsg}`);
      }

      const data = await response.json();
      const botText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that response. Please try again!";
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', text: `Sorry, I encountered an error: ${err.message || err}. Make sure your API key is valid.` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
    // Timeout to let input state set, then fire handleSend
    setTimeout(() => {
      const sendButton = document.getElementById('chat-send-btn');
      sendButton?.click();
    }, 50);
  };

  const renderMessageText = (text: string) => {
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Bullet points
    html = html.replace(/^\s*-\s+(.*?)$/gm, '• $1');
    // Line breaks
    html = html.replace(/\n/g, '<br />');
    
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="chat-fab-btn"
        title="AI Assistant"
      >
        <MessageSquare size={20} />
        <span className="chat-fab-pulse"></span>
      </button>

      {/* Chat Container */}
      <div className={`ai-chat-container ${isOpen ? 'open' : ''}`}>
        <div className="ai-chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="ai-avatar-badge"><Leaf size={14} /></div>
            <div>
              <div className="ai-chat-title">AI Assistant</div>
              <div style={{ fontSize: 10, color: '#34D399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#34D399', display: 'inline-block' }}></span>
                Online
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="chat-header-icon" onClick={() => setShowSettings(!showSettings)} title="API Key settings"><Settings size={14} /></button>
            <button className="chat-header-icon" onClick={() => setIsOpen(false)}><X size={14} /></button>
          </div>
        </div>

        {showSettings ? (
          <div className="chat-settings-panel">
            <h4 style={{ margin: '0 0 10px 0', color: 'var(--gray-800)', fontSize: 14 }}>Settings</h4>
            <p style={{ fontSize: 12, color: 'var(--gray-600)', margin: '0 0 12px 0', lineHeight: 1.4 }}>
              To power the AI Assistant, enter your Google Gemini API Key below. Your key is stored safely on your browser and is never sent to our server.
            </p>
            {apiKey ? (
              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', padding: 10, borderRadius: 10, marginBottom: 14, fontSize: 12, color: '#047857', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle size={14} /> API Key is loaded.
                <button onClick={handleClearKey} style={{ background: 'none', border: 'none', color: '#B91C1C', textDecoration: 'underline', padding: 0, margin: '6px 0 0', display: 'block', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>
                  Reset / Clear Key
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveKey}>
                <input
                  type="password"
                  name="apiKey"
                  placeholder="Paste AI Studio API Key"
                  className="chat-key-input"
                  required
                />
                <button type="submit" className="chat-save-btn">Save Key</button>
              </form>
            )}
            <button onClick={() => setShowSettings(false)} className="chat-back-btn">← Back to Chat</button>
          </div>
        ) : (
          <>
            <div className="chat-messages-area">
              {messages.map((msg, i) => (
                <div key={i} className={`chat-bubble-wrapper ${msg.role}`}>
                  <div className={`chat-bubble ${msg.role}`}>
                    {renderMessageText(msg.text)}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="chat-bubble-wrapper model">
                  <div className="chat-bubble model typing">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions rails */}
            {messages.length === 1 && (
              <div className="chat-suggestions-container">
                <button onClick={() => handleSuggestion('Suggest some fresh vegetables to buy')} className="chat-suggest-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Carrot size={13} /> Suggest Veggies</button>
                <button onClick={() => handleSuggestion('What are today\'s Mandi rates?')} className="chat-suggest-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><TrendingUp size={13} /> Mandi Rates</button>
                <button onClick={() => handleSuggestion('How much is the delivery cost?')} className="chat-suggest-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Truck size={13} /> Delivery Info</button>
              </div>
            )}

            <form onSubmit={handleSend} className="chat-input-container">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask something..."
                className="chat-message-input"
                disabled={isLoading}
              />
              <button
                type="submit"
                id="chat-send-btn"
                className="chat-submit-btn"
                disabled={isLoading || !input.trim()}
              >
                <Send size={14} />
              </button>
            </form>
          </>
        )}
      </div>
    </>
  );
}

