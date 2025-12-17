import React, { useState, useEffect, useRef } from 'react';
import { llmAPI } from '../../services/api';
import { MessageSquare, Send, Sparkles, Loader } from 'lucide-react';
import './Insights.css';

const Insights = () => {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  // Ref for auto-scrolling the messages container
  const messagesEndRef = useRef(null);

  // Auto-scroll effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Function to clean up common Markdown formatting from AI response
  const cleanupText = (text) => {
    if (typeof text !== 'string') return text;
    // Remove leading/trailing newlines or spaces
    text = text.trim();
    // Remove common Markdown heading symbols (#, ##, etc.) at the start of a line
    text = text.replace(/^#+\s*/gm, ''); 
    // Remove common bolding/list markers that the LLM might use
    text = text.replace(/\*\*/g, ''); 
    text = text.replace(/\*/g, '');
    text = text.replace(/^-/gm, ''); 
    
    return text;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) return;

    const userMessage = { role: 'user', content: cleanPrompt };
    setMessages(prev => [...prev, userMessage]);
    setPrompt('');
    setLoading(true);

    try {
      const response = await llmAPI.getInsight(cleanPrompt);
      const aiMessage = { role: 'assistant', content: response.data.response };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      const errorMessage = {
        role: 'assistant',
        content: 'I am unable to process your request right now. Please check your network connection or try a different query.',
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="insights-page">
      <div className="container">
        <div className="insights-header">
          <h1><Sparkles size={32} />AI Trading Insights</h1>
          <p>Get intelligent insights about market signals, data analysis, and trading strategies.</p>
        </div>

        <div className="card chat-card">
          <div className="card-header">
            <h3 className="card-title"><MessageSquare size={20} />Chat with AI Assistant</h3>
          </div>
          <div className="card-body">
            {messages.length === 0 ? (
              <div className="empty-chat">
                <Sparkles size={64} />
                <h3>Ask me anything about trading</h3>
                <p>Example: "What does a high Z-score on EURUSD typically indicate?"</p>
                <p>Note: I will only answer questions related to quantitative trading and data analysis.</p>
              </div>
            ) : (
              <div className="messages-container">
                {messages.map((message, index) => (
                  <div key={index} className={`message ${message.role} ${message.isError ? 'error' : ''}`}>
                    <div className="message-avatar">{message.role === 'user' ? '👤' : '🤖'}</div>
                    <div className="message-content">
                      {/* Using the cleanupText function here */}
                      <div className="message-text">{cleanupText(message.content)}</div>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="message assistant loading-message">
                    <div className="message-avatar">🤖</div>
                    <div className="message-content">
                      <div className="message-loading">
                        <Loader className="spinner-icon" size={20} />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
          <div className="card-footer">
            <form onSubmit={handleSubmit} className="chat-form">
              <input
                type="text"
                className="chat-input"
                placeholder="Ask about trading strategies, metrics, or signals..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={loading}
              />
              <button type="submit" className="btn btn-primary" disabled={loading || !prompt.trim()}>
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Insights;