import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import './DMPanel.css';

const DMPanel = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const chatEndRef = useRef(null);

    const currentUserId = localStorage.getItem('letswatch_user_id');

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat.id);
            // Polling for new messages (Simplified for MVP, would use Sockets in prod)
            const interval = setInterval(() => fetchMessages(selectedChat.id, true), 3000);
            return () => clearInterval(interval);
        }
    }, [selectedChat]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchConversations = async () => {
        setLoading(true);
        try {
            // Mocking conversations for now if API not ready, or real if it is
            const data = await api.get('/chats').catch(() => []);
            setConversations(data || []);
        } finally { setLoading(false); }
    };

    const fetchMessages = async (chatId, isPolling = false) => {
        try {
            const data = await api.get(`/chats/${chatId}/messages`);
            // Only update if count changed or forced
            if (data.length !== messages.length || !isPolling) {
                setMessages(data);
            }
        } catch (e) {}
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat) return;

        try {
            const msg = await api.post(`/chats/${selectedChat.id}/messages`, { content: newMessage });
            setMessages([...messages, msg]);
            setNewMessage('');
        } catch (e) {
            alert("Failed to send message");
        }
    };

    return (
        <div className="dm-panel-container fade-in">
            <div className="dm-sidebar">
                <div className="sidebar-header">
                    <h2>Messages</h2>
                </div>
                <div className="chat-list">
                    {loading ? (
                        <div className="dm-loader">Loading chats...</div>
                    ) : conversations.length === 0 ? (
                        <div className="no-chats">No conversations yet.</div>
                    ) : (
                        conversations.map(chat => (
                            <div 
                                key={chat.id} 
                                className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
                                onClick={() => setSelectedChat(chat)}
                            >
                                <div className="chat-avatar">{chat.User?.name?.[0] || '?'}</div>
                                <div className="chat-info">
                                    <h4>{chat.User?.name || 'Unknown User'}</h4>
                                    <p>{chat.lastMessage || 'Click to chat'}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="dm-main">
                {selectedChat ? (
                    <>
                        <div className="chat-header">
                            <div className="header-user">
                                <div className="user-avatar">{selectedChat.User?.name?.[0]}</div>
                                <h3>{selectedChat.User?.name}</h3>
                            </div>
                            <div className="header-actions">
                                <button className="action-btn">🎥</button>
                                <button className="action-btn">⋮</button>
                            </div>
                        </div>
                        <div className="messages-area">
                            {messages.map((msg, i) => (
                                <div key={i} className={`message-wrapper ${msg.senderId === currentUserId ? 'own' : ''}`}>
                                    <div className="message-content">
                                        <p>{msg.content}</p>
                                        <span className="msg-time">{new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>
                        <form className="chat-input-area" onSubmit={handleSendMessage}>
                            <input 
                                type="text" 
                                placeholder="Write a message..." 
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                            />
                            <button type="submit" className="send-btn">🚀</button>
                        </form>
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <div className="hero-icon">💬</div>
                        <h2>Your Inbox</h2>
                        <p>Select a conversation to start messaging your screenmates.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DMPanel;
