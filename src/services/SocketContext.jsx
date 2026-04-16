import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { getDefaultServerUrl } from './serverUrl';

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('letswatch_token');
    const serverUrl = localStorage.getItem('letswatch_server_url') || getDefaultServerUrl();
    
    if (!token) return;

    const newSocket = io(serverUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10
    });

    newSocket.on('connect', () => {
      console.log('🔌 Socket connected');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
      setConnected(false);
    });

    newSocket.on('online-users', (users) => {
      setOnlineUsers(users);
    });

    newSocket.on('user-online', ({ userId }) => {
      setOnlineUsers(prev => prev.includes(userId) ? prev : [...prev, userId]);
    });

    newSocket.on('user-offline', ({ userId }) => {
      setOnlineUsers(prev => prev.filter(id => id !== userId));
    });

    newSocket.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      newSocket.close();
      socketRef.current = null;
    };
  }, []);

  const reconnect = () => {
    if (socketRef.current) {
      socketRef.current.close();
    }
    const token = localStorage.getItem('letswatch_token');
    const serverUrl = localStorage.getItem('letswatch_server_url') || getDefaultServerUrl();
    if (!token) return;

    const newSocket = io(serverUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    newSocket.on('connect', () => setConnected(true));
    newSocket.on('disconnect', () => setConnected(false));
    newSocket.on('online-users', (users) => setOnlineUsers(users));
    newSocket.on('user-online', ({ userId }) => setOnlineUsers(prev => prev.includes(userId) ? prev : [...prev, userId]));
    newSocket.on('user-offline', ({ userId }) => setOnlineUsers(prev => prev.filter(id => id !== userId)));

    socketRef.current = newSocket;
    setSocket(newSocket);
  };

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, connected, reconnect }}>
      {children}
    </SocketContext.Provider>
  );
};
