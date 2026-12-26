import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './style.css';
import './reading-comfort.css';
import './overview-dashboard.css';
import './study-area.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);