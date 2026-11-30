import React, { useState, useEffect, useRef } from 'react';
import { Send, AlertCircle, User, Paperclip, Mail, Phone, MapPin, Lightbulb } from 'lucide-react';
import './FarmerInbox.css';

interface Conversation {
  id: string;
  customer_name: string;
  farmer_id: number;
  last_message: string;
  last_message_at: string;
  unread_count: number;
}

interface Message {
  id: string;
  sender_role: 'customer' | 'farmer' | 'system';
  content: string;
  attachment_url?: string | null;
  created_at: string;
  status: string;
}

interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  avatar: string;
  membership: string;
  orders_count: number;
  total_spent: number;
  preferences: string;
}

interface FarmerInboxProps {
  farmerName?: string;
}

export default function FarmerInbox({ farmerName = "Farmer" }: FarmerInboxProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch conversations list for this farmer dashboard (poll every 4s)
  useEffect(() => {
    const fetchConvs = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/conversations?farmer_name=${encodeURIComponent(farmerName)}`);
        if (res.ok) {
          const data = await res.json();
          setConversations(data);
        }
      } catch (err) {
        console.error("Failed to sync conversations list:", err);
      }
    };
    fetchConvs();
    const interval = setInterval(fetchConvs, 4000);
    return () => clearInterval(interval);
  }, []);

  // 2. Fetch messages for the selected active conversation (poll every 2.5s)
  useEffect(() => {
    if (!activeConv) {
      setMessages([]);
      return;
    }

    const fetchMessages = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/conversations/${activeConv.id}/messages`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (err) {
        console.error("Failed to sync messages:", err);
      }
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 2500);
    return () => clearInterval(interval);
  }, [activeConv]);

  // 3. Fetch customer profile when active customer changes
  useEffect(() => {
    if (!activeConv) {
      setCustomerProfile(null);
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/customers/${activeConv.customer_name}`);
        if (res.ok) {
          const profile = await res.json();
          setCustomerProfile(profile);
        }
      } catch (err) {
        console.error("Failed to fetch customer profile:", err);
      }
    };
    fetchProfile();
  }, [activeConv]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !activeConv || isSending) return;

    const text = reply.trim();
    setReply('');
    setIsSending(true);

    const formData = new FormData();
    formData.append('sender_role', 'farmer');
    formData.append('content', text);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const newMsg = await res.json();
        setMessages(prev => [...prev, newMsg]);
      }
    } catch (err) {
      console.error("Failed to send farmer reply:", err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="farmer-inbox-root">
      {/* Sidebar List */}
      <div className="farmer-inbox-sidebar">
        <h4 className="inbox-header-title">Customer Chats</h4>
        <div className="inbox-threads-list">
          {conversations.length === 0 ? (
            <div className="empty-threads">No customer sessions active.</div>
          ) : (
            conversations.map((c) => (
              <div 
                key={c.id} 
                onClick={() => setActiveConv(c)}
                className={`inbox-thread-card ${activeConv?.id === c.id ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="thread-customer-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><User size={13} /> {c.customer_name}</span>
                  {c.unread_count > 0 && <span className="thread-badge">{c.unread_count}</span>}
                </div>
                <div className="thread-last-msg">{c.last_message}</div>
                <div className="thread-time">{c.last_message_at}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Messaging Pane */}
      <div className="farmer-inbox-chatpane">
        {activeConv ? (
          <div style={{ display: 'flex', flex: 1, height: '100%', overflow: 'hidden' }}>
            {/* Thread Area */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', borderRight: '1px solid #e2e8f0' }}>
              {/* Header info */}
              <div className="chatpane-header">
                <strong>Chatting with {activeConv.customer_name}</strong>
                <span className="chatpane-status">Customer Session</span>
              </div>

              {/* Bubble list */}
              <div className="chatpane-messages">
                {messages.map((m) => (
                  <div key={m.id} className={`inbox-msg-row ${m.sender_role}`}>
                    <div className={`inbox-chat-bubble ${m.sender_role}`}>
                      {m.content}
                      {m.attachment_url && (
                        <div style={{ marginTop: 6, fontSize: 11, background: 'rgba(0, 0, 0, 0.05)', padding: '3px 8px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Paperclip size={11} /> {m.attachment_url.replace("file_upload:", "")}
                        </div>
                      )}
                      <span className="inbox-msg-time">{m.created_at || "Just now"}</span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Form reply input */}
              <form onSubmit={handleSend} className="chatpane-input-area">
                <input 
                  type="text"
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="Type reply to customer..."
                  className="chatpane-input"
                  disabled={isSending}
                />
                <button type="submit" className="chatpane-send-btn" disabled={isSending || !reply.trim()}>
                  <Send size={16} />
                </button>
              </form>
            </div>

            {/* Customer Details Panel */}
            {customerProfile && (
              <div className="farmer-inbox-custprofile">
                <div className="custprofile-header">
                  <div className="custprofile-avatar">{customerProfile.avatar}</div>
                  <h5 className="custprofile-name">{customerProfile.name}</h5>
                  <span className="custprofile-badge">{customerProfile.membership}</span>
                </div>
                <div className="custprofile-body">
                  <div className="custprofile-section">
                    <label className="custprofile-label">Contact Details</label>
                    <div className="custprofile-val" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={13} /> {customerProfile.email}</div>
                    <div className="custprofile-val" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={13} /> {customerProfile.phone}</div>
                    <div className="custprofile-val" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={13} /> {customerProfile.location}</div>
                  </div>
                  <div className="custprofile-section">
                    <label className="custprofile-label">History Stats</label>
                    <div className="custprofile-metric-grid">
                      <div className="metric-box">
                        <div className="metric-val">{customerProfile.orders_count}</div>
                        <div className="metric-lbl">Orders</div>
                      </div>
                      <div className="metric-box">
                        <div className="metric-val">₹{customerProfile.total_spent}</div>
                        <div className="metric-lbl">Total Spent</div>
                      </div>
                    </div>
                  </div>
                  <div className="custprofile-section">
                    <label className="custprofile-label">Preferences</label>
                    <div className="custprofile-preferences" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Lightbulb size={13} /> {customerProfile.preferences}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="chatpane-empty">
            <AlertCircle size={32} color="#94a3b8" />
            <p>Select a customer conversation from the list to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
}
