import React, { useState, useEffect } from 'react';

const Notification = ({ message, type }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (message) {
            setVisible(true);
            const timer = setTimeout(() => {
                setVisible(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    if (!visible) return null;

    const baseClasses = 'fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm transition-all duration-300';
    const typeClasses = {
        info: 'bg-blue-500 text-white',
        success: 'bg-green-500 text-white',
        error: 'bg-red-500 text-white',
    };

    const resolvedTypeClass = typeClasses[type] || 'bg-gray-800 text-white';

    return (
        <div className={`${baseClasses} ${resolvedTypeClass}`}>
            {message}
        </div>
    );
};

export default Notification;