import React from 'react';
import { Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import CreateRoom from '../pages/CreateRoom';
import Onboarding from '../pages/Onboarding';
import Intro from '../pages/Intro';
import Profile from '../pages/Profile';
import Room from '../pages/Room';
import ExtensionLanding from '../pages/ExtensionLanding';
import Discover from '../pages/Discover';
import Matches from '../pages/Matches';

export const RootRoute = () => {
  const introShown = sessionStorage.getItem('letswatch_intro_shown') === 'true';
  const isProfileComplete = localStorage.getItem('letswatch_profile_complete') === 'true';

  if (isProfileComplete && !localStorage.getItem('letswatch_peer_id')) {
    const username = localStorage.getItem('letswatch_username') || 'Guest';
    const safeName = username.replace(/[^a-zA-Z0-9]/g, '');
    const randomStr = Math.random().toString(36).substring(2, 6);
    const stableId = `${safeName}-${randomStr}`;
    localStorage.setItem('letswatch_peer_id', stableId);
  }

  if (!introShown) return <Navigate to="/intro" />;
  return isProfileComplete ? <Navigate to="/dashboard" /> : <Navigate to="/onboarding" />;
};

export const APP_ROUTES = [
  { path: '/', element: <RootRoute /> },
  { path: '/intro', element: <Intro /> },
  { path: '/onboarding', element: <Onboarding /> },
  { path: '/login', element: <Login /> },
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/create-room', element: <CreateRoom /> },
  { path: '/profile', element: <Profile /> },
  { path: '/discover', element: <Discover /> },
  { path: '/matches', element: <Matches /> },
  { path: '/extension', element: <ExtensionLanding /> },
  { path: '/room/:roomId', element: <Room /> },
  { path: '*', element: <Navigate to="/" /> }
];
