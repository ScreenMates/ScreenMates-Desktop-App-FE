import React from 'react';
import { Navigate } from 'react-router-dom';
import Welcome from '../pages/Welcome';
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
  const isProfileComplete = localStorage.getItem('letswatch_profile_complete') === 'true';
  const token = localStorage.getItem('letswatch_token');

  // Skip Intro for now to ensure user reaches the Welcome gateway
  // If already logged in, go to dashboard
  if (token && isProfileComplete) {
    return <Navigate to="/dashboard" />;
  }
  
  // Default to Welcome screen for the entry gateway
  return <Welcome />;
};

export const APP_ROUTES = [
  { path: '/', element: <RootRoute /> },
  { path: '/welcome', element: <Welcome /> },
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
