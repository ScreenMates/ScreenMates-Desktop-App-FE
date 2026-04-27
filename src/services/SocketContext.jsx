import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { getDefaultServerUrl } from './serverUrl';

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const serverUrl = localStorage.getItem('letswatch_server_url') || getDefaultServerUrl();
        const newSocket = io(serverUrl, {
            transports: ['websocket'],
            autoConnect: true
        });

        setSocket(newSocket);

        return () => newSocket.close();
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};
