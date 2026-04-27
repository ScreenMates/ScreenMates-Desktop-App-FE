import React, { useState, useEffect, useRef } from 'react';
import './FriendChat.css';

const FriendChat = ({ friend, myId, onClose, onRemove, onClearHistory }) => {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const chatEndRef = useRef(null);

    useEffect(() => {
        const savedHistory = JSON.parse(localStorage.getItem(`chat_history_${friend.id}`) || '[]');
        setMessages(savedHistory);
        scrollToBottom();
    }, [friend.id]);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = () => {
        if (!inputText.trim()) return;

        const msg = {
            sender: myId,
            text: inputText,
            timestamp: new Date().toISOString()
        };

        const newHistory = [...messages, msg];
        setMessages(newHistory);
        localStorage.setItem(`chat_history_${friend.id}`, JSON.stringify(newHistory));
        setInputText('');
        scrollToBottom();

        window.dispatchEvent(new CustomEvent('send-dm', {
            detail: { targetId: friend.id, message: msg }
        }));
    };

    // Auto-scroll on new messages
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const [showOptions, setShowOptions] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [confirmRemove, setConfirmRemove] = useState(false);

    return (
        <div className="friend-chat-modal fade-in">
            <div className="chat-header">
                <div className="chat-avatar">
                    {friend.avatar ? <img src={friend.avatar} alt="av" /> : friend.name[0]}
                </div>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>{friend.name}</h3>
                    {/* IG Style Online Status: Only show 'Active now' if typing or recently messaged */}
                    {messages.length > 0 && <span style={{ fontSize: '0.7rem', color: '#888' }}>Active recently</span>}
                </div>
                <div style={{ marginLeft: 'auto', position: 'relative' }}>
                    <button className="options-btn" onClick={() => setShowOptions(!showOptions)}>⋮</button>
                    {showOptions && <div className="chat-options-menu">
                        <button className={confirmDelete ? "confirm-danger" : ""} onClick={() => {
                            if (!confirmDelete) {
                                setConfirmDelete(true);
                                // Reset confirm after 3s
                                setTimeout(() => setConfirmDelete(false), 3000);
                                return;
                            }
                            onClearHistory && onClearHistory(friend.id);
                            setMessages([]);
                            setConfirmDelete(false);
                            setShowOptions(false);
                        }}>
                            {confirmDelete ? "Sure? Click again" : "Clear History"}
                        </button>

                        <button className={confirmRemove ? "confirm-danger" : ""}
                            style={{ color: '#ff6b6b' }}
                            onClick={() => {
                                if (!confirmRemove) {
                                    setConfirmRemove(true);
                                    setTimeout(() => setConfirmRemove(false), 3000);
                                    return;
                                }
                                onRemove && onRemove(friend.id);
                                setConfirmRemove(false);
                                onClose();
                            }}>
                            {confirmRemove ? "Really Remove?" : "Remove Friend"}
                        </button>
                    </div>
                    }
                </div>
                <button className="close-btn" onClick={onClose}>×</button>
            </div>

            <div className="chat-body">
                {messages.map((m, i) => (
                    <div key={i} className={`chat-bubble ${m.sender === myId ? 'me' : 'them'}`}>
                        <p>{m.text}</p>
                        <span className="time">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>

            <div className="chat-input-area">
                <input
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                />
                <button onClick={handleSend}>➤</button>
            </div>
        </div>
    );
};

export default FriendChat;
