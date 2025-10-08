import React, { useState } from 'react';
import './App.css';
import LoginScreen  from './Components/LoginScreen';
import DashboardScreen from './Components/DashboardScreen';
import Notification from './Components/Notification';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [notification, setNotification] = useState({ message: '', type: '', key: 0 });

    const showNotification = (message, type = 'info') => {
        setNotification({ message, type, key: Date.now() });
    };

    const handleLogin = () => {
        setIsLoggedIn(true);
        showNotification('Welcome! You have successfully logged in.', 'success');
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        showNotification('You have been logged out successfully.', 'success');
    };

    return (
        <>
            <Notification
                key={notification.key}
                message={notification.message}
                type={notification.type}
            />
            <div className={`screen-transition ${!isLoggedIn ? '' : 'screen-hidden'}`}>
                <LoginScreen onLogin={handleLogin} />
            </div>
            <div className={`screen-transition ${isLoggedIn ? '' : 'screen-hidden'}`}>
                {isLoggedIn && <DashboardScreen onLogout={handleLogout} showNotification={showNotification} />}
            </div>
        </>
    );
}

export default App;