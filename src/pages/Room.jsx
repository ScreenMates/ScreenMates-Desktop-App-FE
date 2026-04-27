import React, { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Peer from 'peerjs';
import VideoPlayer from '../components/features/VideoPlayer';
import Chat from '../components/features/Chat';
import './Room.css';
import { profanityFilter } from '../utils/profanity';

const Room = () => {
    const { roomId } = useParams();
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    const filePath = location.state?.filePath;
    const sourceType = location.state?.sourceType || searchParams.get('source') || 'file';
    const mode = searchParams.get('mode') || 'viewer';
    const isHost = mode === 'host';
    
    const [peerId, setPeerId] = useState(null);
    const [status, setStatus] = useState('connecting'); // connecting, connected, error
    const [connectedUsers, setConnectedUsers] = useState([]);
    const [stream, setStream] = useState(null);
    const [messages, setMessages] = useState([]);
    const [countdown, setCountdown] = useState(null);
    
    const videoRef = useRef(null);
    const peerRef = useRef(null);
    const connectionsRef = useRef({});
    const username = useRef(localStorage.getItem('letswatch_username') || `Guest-${Math.floor(Math.random() * 1000)}`).current;

    // --- PeerJS & Stability ---
    useEffect(() => {
        const initializePeer = () => {
            const peer = new Peer(isHost ? roomId : undefined, {
                debug: 1,
                config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
            });

            peer.on('open', (id) => {
                setPeerId(id);
                setStatus('connected');
                if (!isHost) connectToHost(peer, roomId);
            });

            peer.on('connection', handleDataConnection);
            peer.on('call', (call) => {
                call.answer();
                call.on('stream', (remoteStream) => setStream(remoteStream));
            });

            peer.on('error', (err) => {
                console.error("Peer Error:", err);
                setStatus('error');
                if (err.type === 'peer-unavailable') setStatus('reconnecting');
            });

            peerRef.current = peer;
        };

        initializePeer();
        return () => peerRef.current?.destroy();
    }, [roomId, isHost]);

    const connectToHost = (peer, hostId) => {
        const conn = peer.connect(hostId, { metadata: { username } });
        handleDataConnection(conn);
    };

    const handleDataConnection = (conn) => {
        conn.on('open', () => {
            connectionsRef.current[conn.peer] = conn;
            if (isHost) {
                setConnectedUsers(prev => [...prev, { peerId: conn.peer, username: conn.metadata?.username || 'User' }]);
                if (stream || (videoRef.current?.captureStream)) callPeer(conn.peer);
            }
        });
        conn.on('data', (data) => handleIncomingData(data, conn.peer));
        conn.on('close', () => {
            delete connectionsRef.current[conn.peer];
            if (isHost) setConnectedUsers(prev => prev.filter(u => u.peerId !== conn.peer));
        });
    };

    const callPeer = (remotePeerId) => {
        const s = stream || videoRef.current?.captureStream?.();
        if (s && peerRef.current) peerRef.current.call(remotePeerId, s);
    };

    const handleIncomingData = (data, senderId) => {
        if (data.type === 'sync') {
            if (isHost || !videoRef.current) return;
            const { event, currentTime } = data.payload;
            const diff = Math.abs(videoRef.current.currentTime - currentTime);
            if (diff > 0.5) videoRef.current.currentTime = currentTime;
            if (event === 'play') videoRef.current.play();
            else if (event === 'pause') videoRef.current.pause();
        } else if (data.type === 'chat') {
            setMessages(prev => [...prev, data.payload]);
            if (isHost) broadcast({ type: 'chat', payload: data.payload }, senderId);
        }
    };

    const broadcast = (data, excludeId = null) => {
        Object.values(connectionsRef.current).forEach(conn => {
            if (conn.peer !== excludeId && conn.open) conn.send(data);
        });
    };

    const emitSync = (event) => {
        if (!isHost || !videoRef.current) return;
        broadcast({ type: 'sync', payload: { event, currentTime: videoRef.current.currentTime } });
    };

    return (
        <div className="room-container premium-glass">
            <div className="room-status-bar">
                <div className={`status-dot ${status}`}></div>
                <span>{status === 'connected' ? 'LIVE' : status.toUpperCase()}</span>
                {isHost && <span className="user-count">👤 {connectedUsers.length + 1}</span>}
            </div>

            <div className="room-layout">
                <div className="video-area">
                    <VideoPlayer 
                        ref={videoRef}
                        isHost={isHost}
                        stream={stream}
                        filePath={filePath}
                        sourceType={sourceType}
                        onPlay={() => emitSync('play')}
                        onPause={() => emitSync('pause')}
                        onSeek={() => emitSync('seek')}
                    />
                    {countdown && <div className="countdown">{countdown}</div>}
                </div>
                <div className="chat-area">
                    <Chat 
                        messages={messages} 
                        username={username}
                        onSendMessage={(text) => {
                            const msg = { user: username, text: profanityFilter.clean(text), time: new Date().toLocaleTimeString() };
                            setMessages(prev => [...prev, msg]);
                            if (isHost) broadcast({ type: 'chat', payload: msg });
                            else connectionsRef.current[roomId]?.send({ type: 'chat', payload: msg });
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default Room;
