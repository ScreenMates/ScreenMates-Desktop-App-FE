import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useSocket } from '../services/SocketContext';
import { useToast } from '../services/ToastContext';
import './DMPanel.css';

const DMPanel = () => {
    const [threads, setThreads] = useState([]);
    const [selectedThread, setSelectedThread] = useState(null);
    const [messages, setMessages] = useState([]);
    const [aiMessages, setAiMessages] = useState([
        {
            id: 'ai-welcome',
            sender_id: 'ai',
            content: 'Hi, I am your cinema assistant. Ask me for movie suggestions, date night picks, or genre recommendations.',
            createdAt: new Date().toISOString()
        }
    ]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [typingUsers, setTypingUsers] = useState({});
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const myId = localStorage.getItem('letswatch_user_id');
    const { socket, onlineUsers } = useSocket() || {};
    const toast = useToast();

    // Fetch threads
    useEffect(() => {
        const fetchThreads = async () => {
            try {
                const data = await api.get('/messages/threads');
                setThreads(data);
            } catch (error) {
                console.error("Fetch threads failed", error);
            } finally {
                setLoading(false);
            }
        };

        fetchThreads();
        const interval = setInterval(fetchThreads, 8000);
        return () => clearInterval(interval);
    }, []);

    // Socket.IO: Listen for new messages
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = ({ message, thread }) => {
            // Update thread list
            setThreads(prev => {
                const exists = prev.find(t => t.partner.id === thread.partner.id);
                if (exists) {
                    return prev.map(t =>
                        t.partner.id === thread.partner.id
                            ? { ...t, lastMessage: thread.lastMessage, unreadCount: (t.unreadCount || 0) + 1 }
                            : t
                    ).sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));
                }
                return [{ ...thread, unreadCount: 1 }, ...prev];
            });

            // If this conversation is open, add the message
            if (selectedThread?.partner.id === message.sender_id || selectedThread?.partner.id === message.receiver_id) {
                setMessages(prev => {
                    if (prev.find(m => m.id === message.id)) return prev;
                    return [...prev, message];
                });
            }
        };

        const handleTyping = ({ userId, userName }) => {
            setTypingUsers(prev => ({ ...prev, [userId]: userName }));
        };
        const handleStopTyping = ({ userId }) => {
            setTypingUsers(prev => {
                const copy = { ...prev };
                delete copy[userId];
                return copy;
            });
        };

        const handleMessagesRead = ({ readBy }) => {
            if (selectedThread?.partner.id === readBy) {
                setMessages(prev => prev.map(m => ({ ...m, isRead: true })));
            }
        };

        socket.on('new-message', handleNewMessage);
        socket.on('user-typing', handleTyping);
        socket.on('user-stop-typing', handleStopTyping);
        socket.on('messages-read', handleMessagesRead);

        return () => {
            socket.off('new-message', handleNewMessage);
            socket.off('user-typing', handleTyping);
            socket.off('user-stop-typing', handleStopTyping);
            socket.off('messages-read', handleMessagesRead);
        };
    }, [socket, selectedThread]);

    // Fetch messages when selecting a thread
    useEffect(() => {
        if (!selectedThread) return;

        const fetchMessages = async () => {
            try {
                const data = await api.get(`/messages/${selectedThread.partner.id}`);
                setMessages(data);
                // Mark as read
                api.put(`/messages/${selectedThread.partner.id}/read`).catch(() => {});
                // Clear unread count in thread list
                setThreads(prev => prev.map(t =>
                    t.partner.id === selectedThread.partner.id ? { ...t, unreadCount: 0 } : t
                ));
            } catch (error) {
                console.error("Fetch messages failed", error);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [selectedThread]);

    // Auto-scroll
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // Handle typing indicator
    const handleTypingInput = (e) => {
        setNewMessage(e.target.value);
        if (socket && selectedThread && selectedThread.partner.id !== 'ai') {
            socket.emit('typing', { receiverId: selectedThread.partner.id });
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                socket.emit('stop-typing', { receiverId: selectedThread.partner.id });
            }, 2000);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedThread) return;

        // AI Chat
        if (selectedThread.partner.id === 'ai') {
            const userMsg = { id: Date.now().toString(), sender_id: myId, content: newMessage, createdAt: new Date().toISOString() };
            setAiMessages(prev => [...prev, userMsg]);
            const question = newMessage;
            setNewMessage('');

            const apiKey = localStorage.getItem('letswatch_gemini_api_key') || localStorage.getItem('gemini_api_key');
            if (!apiKey) {
                setTimeout(() => {
                    setAiMessages(prev => [...prev, { id: Date.now() + 1, sender_id: 'ai', content: "⚠️ Please set your Gemini API Key in Settings to use AI chat.", createdAt: new Date().toISOString() }]);
                }, 800);
                return;
            }

            // Show typing indicator
            setTypingUsers(prev => ({ ...prev, ai: 'AI' }));

            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ role: 'user', parts: [{ text: `You are a cinematic assistant in the "Watch&Match" app. Help with movies. Question: ${question}` }] }]
                    })
                });
                const data = await response.json();
                const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a response.";
                setAiMessages(prev => [...prev, { id: Date.now() + 2, sender_id: 'ai', content: text, createdAt: new Date().toISOString() }]);
            } catch (err) {
                setAiMessages(prev => [...prev, { id: Date.now() + 2, sender_id: 'ai', content: "Error communicating with AI.", createdAt: new Date().toISOString() }]);
            } finally {
                setTypingUsers(prev => { const c = { ...prev }; delete c.ai; return c; });
            }
            return;
        }

        // Normal message
        try {
            const msgContent = newMessage;
            setNewMessage('');
            socket?.emit('stop-typing', { receiverId: selectedThread.partner.id });

            const res = await api.post('/messages', {
                receiver_id: selectedThread.partner.id,
                content: msgContent
            });
            setMessages(prev => [...prev, res]);

            setThreads(prev => prev.map(t =>
                t.partner.id === selectedThread.partner.id
                    ? { ...t, lastMessage: { content: msgContent, createdAt: new Date().toISOString(), sender_id: myId } }
                    : t
            ));
        } catch (error) {
            console.error("Send message failed", error);
        }
    };

    const handleBlockSelectedUser = async () => {
        const userId = selectedThread?.partner?.id;
        if (!userId || userId === 'ai') return;

        try {
            await api.post('/profile/blocks', { userId, reason: 'dm-safety' });
            toast?.success('User blocked and removed from your chats.');
            setThreads(prev => prev.filter(t => t.partner.id !== userId));
            setSelectedThread(null);
        } catch (error) {
            console.error('Block from DM failed', error);
            toast?.error(error.message || 'Could not block user');
        }
    };

    const handleReportSelectedUser = async () => {
        const userId = selectedThread?.partner?.id;
        if (!userId || userId === 'ai') return;

        try {
            await api.post('/profile/reports', {
                reportedUserId: userId,
                category: 'harassment',
                details: 'Submitted from DM panel'
            });
            toast?.success('Report submitted successfully.');
        } catch (error) {
            console.error('Report from DM failed', error);
            toast?.error(error.message || 'Could not submit report');
        }
    };

    const isOnline = (userId) => onlineUsers?.includes(userId);
    const isPartnerTyping = selectedThread && typingUsers[selectedThread.partner.id];

    if (loading && threads.length === 0) return <div className="panel-loading">Loading Chats... 💬</div>;

    const aiThread = {
        partner: { id: 'ai', name: '🤖 Cinema AI', photos: [] },
        lastMessage: { content: 'Ask about movies! 🍿', createdAt: new Date().toISOString() },
        unreadCount: 0
    };

    const allThreads = [aiThread, ...threads];
    const displayMessages = selectedThread?.partner.id === 'ai' ? aiMessages : messages;

    return (
        <div className="dm-container fade-in">
            {/* Thread List */}
            <div className={`dm-sidebar ${selectedThread ? 'hidden-mobile' : ''}`}>
                <div className="dm-sidebar-header">
                    <h2>Messages</h2>
                </div>
                <div className="dm-thread-list">
                    {allThreads.length === 0 ? (
                        <div className="dm-empty">
                            <p>No conversations yet</p>
                            <span>Match with someone to start chatting!</span>
                        </div>
                    ) : (
                        allThreads.map(t => (
                            <div
                                key={t.partner.id}
                                className={`dm-thread-item ${selectedThread?.partner.id === t.partner.id ? 'active' : ''} ${t.partner.id === 'ai' ? 'ai-thread' : ''}`}
                                onClick={() => setSelectedThread(t)}
                            >
                                <div className="dm-avatar-wrapper">
                                    <div className="dm-avatar">
                                        {t.partner.photos?.[0]
                                            ? <img src={t.partner.photos[0]} alt="" />
                                            : <span>{t.partner.name?.[0] || '?'}</span>
                                        }
                                    </div>
                                    {t.partner.id !== 'ai' && isOnline(t.partner.id) && (
                                        <div className="online-dot" />
                                    )}
                                </div>
                                <div className="dm-thread-info">
                                    <div className="dm-thread-top">
                                        <strong>{t.partner.name}</strong>
                                        <span className="dm-time">
                                            {t.partner.id === 'ai' ? 'Bot' : new Date(t.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="dm-thread-bottom">
                                        <p className={`dm-preview ${t.unreadCount > 0 ? 'unread' : ''}`}>
                                            {typingUsers[t.partner.id] ? (
                                                <span className="typing-text">typing...</span>
                                            ) : t.lastMessage.content}
                                        </p>
                                        {t.unreadCount > 0 && (
                                            <span className="unread-badge">{t.unreadCount}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Window */}
            <div className={`dm-chat ${!selectedThread ? 'hidden-mobile' : ''}`}>
                {selectedThread ? (
                    <>
                        <div className="dm-chat-header">
                            <button className="dm-back-btn" onClick={() => setSelectedThread(null)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                            </button>
                            <div className="dm-avatar-wrapper small">
                                <div className="dm-avatar small">
                                    {selectedThread.partner.photos?.[0]
                                        ? <img src={selectedThread.partner.photos[0]} alt="" />
                                        : <span>{selectedThread.partner.name?.[0]}</span>
                                    }
                                </div>
                                {selectedThread.partner.id !== 'ai' && isOnline(selectedThread.partner.id) && (
                                    <div className="online-dot small" />
                                )}
                            </div>
                            <div className="dm-chat-header-info">
                                <strong>{selectedThread.partner.name}</strong>
                                <span className="dm-status">
                                    {selectedThread.partner.id === 'ai' ? 'Always online' :
                                        isOnline(selectedThread.partner.id) ? 'Active now' : 'Offline'}
                                </span>
                            </div>
                            {selectedThread.partner.id !== 'ai' && (
                                <div className="dm-chat-actions">
                                    <button className="dm-chat-action-btn" onClick={handleReportSelectedUser}>Report</button>
                                    <button className="dm-chat-action-btn danger" onClick={handleBlockSelectedUser}>Block</button>
                                </div>
                            )}
                        </div>

                        <div className="dm-messages">
                            {displayMessages.map((m) => {
                                const isMe = m.sender_id === myId || (m.sender_id !== selectedThread.partner.id && m.sender_id !== 'ai');
                                return (
                                    <div key={m.id} className={`dm-bubble-row ${isMe ? 'sent' : 'received'}`}>
                                        <div className={`dm-bubble ${isMe ? 'sent' : 'received'} ${m.sender_id === 'ai' ? 'ai' : ''}`}>
                                            <p>{m.content}</p>
                                            <div className="dm-bubble-meta">
                                                <span className="dm-bubble-time">
                                                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                {isMe && m.sender_id !== 'ai' && (
                                                    <span className={`read-receipt ${m.isRead ? 'read' : ''}`}>
                                                        {m.isRead ? '✓✓' : '✓'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {isPartnerTyping && (
                                <div className="dm-bubble-row received">
                                    <div className="dm-bubble received typing-bubble">
                                        <div className="typing-dots">
                                            <span /><span /><span />
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <form className="dm-input-bar" onSubmit={handleSendMessage}>
                            <input
                                type="text"
                                placeholder="Message..."
                                value={newMessage}
                                onChange={handleTypingInput}
                            />
                            <button type="submit" className="dm-send-btn" disabled={!newMessage.trim()}>
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="dm-placeholder">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 64, height: 64, opacity: 0.3 }}>
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                        <h2>Your Messages</h2>
                        <p>Select a conversation to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DMPanel;
