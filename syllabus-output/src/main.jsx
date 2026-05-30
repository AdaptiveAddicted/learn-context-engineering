import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';

// Design tokens (CSS custom properties) — imported once for the whole app.
import './lib/design-tokens.css';
// Prism syntax-highlighting theme.
import 'prismjs/themes/prism-tomorrow.css';
// Tailwind + app-level styles.
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
