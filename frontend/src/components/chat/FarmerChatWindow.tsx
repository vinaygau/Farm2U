import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Send, 
  X, 
  Paperclip,
  Mic,
  FileText
} from 'lucide-react';
import './FarmerChatWindow.css';

interface FarmerChatWindowProps {
  farmerId: number;
  farmerName: string;
  farmName: string;
  farmerImg: string;
  onClose: () => void;
}

interface FarmerMessage {
  id: string;
  sender_role: 'customer' | 'farmer' | 'system';
  content: string;
  attachment_url?: string | null;
  created_at: string;
  status: 'sent' | 'delivered' | 'read';
}

export default function FarmerChatWindow({ farmerId, farmerName, farmName, farmerImg, onClose }: FarmerChatWindowProps) {
  const [messages, setMessages] = useState<FarmerMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  // Attachment & Voice States
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // 1. Get or Create Conversation on mount
  useEffect(() => {
    const initChat = async () => {
      try {
        const formData = new FormData();
        formData.append('customer_name', 'Demo Customer'); // Logged in customer mock
        formData.append('farmer_id', String(farmerId));
        formData.append('farmer_name', farmerName);

        const res = await fetch("http://127.0.0.1:8000/api/conversations", {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          const conv = await res.json();
          setConversationId(conv.id);
        }
      } catch (err) {
        console.error("Failed to start farmer conversation:", err);
      }
    };
    initChat();
  }, [farmerId, farmerName]);

  // 2. Fetch Chat Messages history & poll for updates (simulating realtime)
  useEffect(() => {
    if (!conversationId) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/conversations/${conversationId}/messages`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (err) {
        console.error("Failed to sync messages:", err);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [conversationId]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice Assistant Web Speech API
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-IN';

      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) setInput(prev => (prev ? prev + ' ' + transcript : transcript));
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice assistant unsupported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setAttachedFile(file);
      if (file.type.startsWith('image/')) {
        setFilePreview(URL.createObjectURL(file));
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!input.trim() && !attachedFile) || !conversationId || isLoading) return;

    const userText = input.trim();
    setInput('');
    setIsLoading(true);

    const formData = new FormData();
    formData.append('sender_role', 'customer');
    formData.append('content', userText);
    if (attachedFile) {
      formData.append('file', attachedFile);
    }

    handleRemoveFile();

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const newMsg = await res.json();
        setMessages(prev => [...prev, newMsg]);
      }
    } catch (err) {
      console.error("Send message error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmoji = (emoji: string) => {
    setInput(prev => prev + emoji);
  };

  return (
    <>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
        accept=".png,.jpg,.jpeg,.webp,.pdf,.docx,.csv,.txt"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        className="farmer-chat-container"
      >
        {/* Header */}
        <div className="farmer-chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={farmerImg} alt={farmerName} className="farmer-chat-avatar-header" />
            <div>
              <div className="farmer-chat-title">{farmerName}</div>
              <div className="farmer-chat-sub">{farmName}</div>
            </div>
          </div>
          <div className="farmer-chat-header-actions">
            <span className="online-dot" style={{ background: '#10b981', alignSelf: 'center', marginRight: 6 }}></span>
            <button className="farmer-chat-header-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Message Container */}
        <div className="farmer-chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`fth-msg-row ${msg.sender_role}`}>
              <div className={`fth-chat-bubble ${msg.sender_role}`}>
                {msg.content}
                {msg.attachment_url && (
                  <div className="chat-msg-attachment" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Paperclip size={12} /> {msg.attachment_url.replace("file_upload:", "")}
                  </div>
                )}
                <div className="chat-msg-time">{msg.created_at || "Just now"}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* File preview */}
        {attachedFile && (
          <div className="farmer-chat-file-preview">
            <div className="preview-pill">
              {filePreview ? <img src={filePreview} alt="attachment" /> : <FileText size={16} />}
              <span className="preview-name">{attachedFile.name}</span>
              <button type="button" onClick={handleRemoveFile} className="remove-preview">✕</button>
            </div>
          </div>
        )}

        {/* Quick Responses row */}
        <div className="chat-emoji-row">
          {['Thanks!', 'Got it', 'Is this organic?', 'Delivering today'].map(replyText => (
            <button key={replyText} type="button" onClick={() => handleEmoji(replyText)} className="emoji-btn">{replyText}</button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="fth-chat-input-area">
          <div className="input-container-row">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="input-action-btn" title="Add file">
              <Paperclip size={18} />
            </button>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={isListening ? "Listening..." : "Message farmer..."}
              className="fth-chat-input"
              rows={1}
            />
            <button type="button" onClick={toggleListening} className="input-action-btn" style={{ color: isListening ? '#ef4444' : 'inherit' }} title="Voice message">
              <Mic size={18} />
            </button>
            <button type="submit" className="fth-chat-send-btn" disabled={isLoading || (!input.trim() && !attachedFile)}>
              <Send size={16} />
            </button>
          </div>
        </form>
      </motion.div>
    </>
  );
}
