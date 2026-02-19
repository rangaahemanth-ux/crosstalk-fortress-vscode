// ============================================================================
// CROSSTALK FORTRESS v7.0 - ENTRY POINT
// ============================================================================
// This file is where React starts. It finds the <div id="root"> in index.html
// and renders our App component inside it.
// ============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Find the root element in index.html
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found. Make sure there is a <div id="root"></div> in your HTML.');
}

// Create a React root and render the App
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
