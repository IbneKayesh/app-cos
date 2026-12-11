import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App.jsx';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { ToastProvider } from '@/components/Toast.jsx';
import { AlertProvider } from '@/hooks/useAlert.jsx';
import { ConfirmProvider } from '@/components/ConfirmDialog.jsx';
import '@/index.css';
import '@/App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AlertProvider>
            <ConfirmProvider>
              <App />
            </ConfirmProvider>
          </AlertProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
