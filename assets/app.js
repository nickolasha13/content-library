import './bootstrap.js';
import './styles/app.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import QuizApp from './components/QuizApp.jsx';

const container = document.getElementById('react-app');
if (container) {
    const root = ReactDOM.createRoot(container);
    root.render(<QuizApp />);
}
