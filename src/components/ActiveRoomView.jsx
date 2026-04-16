import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useToast } from '../services/ToastContext';
import './ActiveRoomView.css';

const ActiveRoomView = ({ roomData, onBack }) => {
    // roomData contains: { room: {...}, participants: [...] }
    const { room, participants } = roomData;
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [timeLeft, setTimeLeft] = useState('');
    const [dismissedFriends, setDismissedFriends] = useState([]);
    const messagesEndRef = useRef(null);
    const myId = localStorage.getItem('letswatch_user_id'); // Assuming saved on login
    const toast = useToast();

    // 1. Countdown Logic
    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            const start = new Date(room.startTime);
            const diff = start - now;

            if (diff <= 0) {
                setTimeLeft('🎥 Showtime Area!');
                clearInterval(timer);
            } else {
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff / (1000 * 60)) % 60);
                const seconds = Math.floor((diff / 1000) % 60);
                setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [room.startTime]);

    // 2. Chat Polling Logic
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const data = await api.get(`/rooms/${room.id}/messages`);
                setMessages(data);
            } catch (error) {
                console.error("Fetch room messages failed", error);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Poll every 3s
        return () => clearInterval(interval);
    }, [room.id]);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const res = await api.post(`/rooms/${room.id}/messages`, { content: newMessage });
            setMessages([...messages, res]);
            setNewMessage('');
        } catch (error) {
            console.error("Send message failed", error);
        }
    };

    const handleAddFriend = async (userId) => {
        try {
            const response = await api.post('/profile/friends/add', { friendId: userId });
            toast?.success(response?.message || 'Friend request sent');
            setDismissedFriends([...dismissedFriends, userId]); // Dismiss from view
        } catch (error) {
            console.error("Add friend failed", error);
            toast?.error(error.message || 'Could not send friend request');
        }
    };

    return (
        <div className="active-room-container fade-in">
            {/* Left: Stream Area */}
            <div className="stream-section">
                <div className="stream-header">
                    <h2>🍿 {room.roomName}</h2>
                    <div className="countdown-pill">{timeLeft}</div>
                </div>

                <div className="video-viewport glow-card">
                    {room.streamMode === 'mp4' ? (
                        <video 
                            src={room.streamUrl || "https://www.w3schools.com/html/mov_bbb.mp4"} 
                            controls 
                            className="cinema-frame"
                        />
                    ) : (
                        <div className="extension-view">
                            <div className="instruction-card">
                                <h3>🌐 Browser Extension Stream</h3>
                                <p>The Host is streaming via the browser extension.</p>
                                <p className="status">Status: Waiting for Host to broadcast...</p>
                                <small>Instructions: Install extension to broadcast or sync play states dynamically.</small>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Sidebar Chat & Suggestions */}
            <div className="room-sidebar">
                {/* Suggestions Module */}
                {participants.length > 1 && (
                    <div className="suggestions-module">
                        <h4>Add Friends in Room:</h4>
                        <div className="friends-list">
                            {participants.map(p => {
                                if (p.id === myId || dismissedFriends.includes(p.id)) return null;
                                return (
                                    <div key={p.id} className="suggest-item">
                                        <div className="avatar-mini">{p.name?.[0]}</div>
                                        <span>{p.name}</span>
                                        <div className="item-actions">
                                            <button className="add-btn" onClick={() => handleAddFriend(p.id)}>➕</button>
                                            <button className="dismiss-btn" onClick={() => setDismissedFriends([...dismissedFriends, p.id])}>✕</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Live Chat */}
                <div className="room-chat">
                    <h4>💬 Room Live Chat</h4>
                    <div className="messages-area">
                        {messages.map((m) => {
                            const isMe = m.Sender?.id === myId;
                            return (
                                <div key={m.id} className={`message-bubble ${isMe ? 'me' : 'them'}`}>
                                    <span className="sender-name">{m.Sender?.name}</span>
                                    <p>{m.content}</p>
                                    <small>{new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                    <form className="chat-input-area" onSubmit={handleSendMessage}>
                        <input 
                            type="text" 
                            placeholder="Type into room..." 
                            value={newMessage} 
                            onChange={e => setNewMessage(e.target.value)} 
                        />
                        <button type="submit" className="send-btn">Send</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ActiveRoomView;
