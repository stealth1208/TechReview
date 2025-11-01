import React, { useState } from 'react';
import { Login } from './Login';
import { Register } from './Register';
import './AuthPage.css';

export const AuthPage: React.FC = () => {
  const [isLoginMode, setIsLoginMode] = useState(true);

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
  };

  return (
    <div className="auth-page">
      <div className="auth-background">
        <div className="auth-background-pattern"></div>
      </div>

      <div className="auth-content">
        {isLoginMode ? (
          <Login onToggleMode={toggleMode} />
        ) : (
          <Register onToggleMode={toggleMode} />
        )}
      </div>
    </div>
  );
};