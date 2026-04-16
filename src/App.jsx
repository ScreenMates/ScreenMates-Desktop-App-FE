import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { APP_ROUTES } from './config/routes';

function App() {
  return (
    <Router>
      <Routes>
        {APP_ROUTES.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
      </Routes>
    </Router>

  );
}

export default App;
