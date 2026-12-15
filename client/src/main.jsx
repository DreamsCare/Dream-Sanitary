import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

function AnalyticsPageView() {
  const location = useLocation();
  const lastPageKey = useRef(null);

  useEffect(() => {
    if (lastPageKey.current === location.key) return;
    lastPageKey.current = location.key;
    window.gtag('event', 'page_view', {
      page_path: location.pathname,
      page_location: `${window.location.origin}${location.pathname}`,
      page_title: document.title,
    });
  }, [location.key, location.pathname]);

  return null;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AnalyticsPageView />
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
