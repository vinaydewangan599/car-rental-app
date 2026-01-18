import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AppProvider } from './context/AppContext.jsx'
import { SocketProvider } from './context/SocketContext.jsx'
import { MotionConfig } from 'motion/react'
import { GoogleOAuthProvider } from '@react-oauth/google'

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <BrowserRouter>
      <AppProvider>
        {/* 🔥 SOCKET PROVIDER HERE */}
        <SocketProvider>
          <MotionConfig viewport={{ once: true }}>
            <App />
          </MotionConfig>
        </SocketProvider>
      </AppProvider>
    </BrowserRouter>
  </GoogleOAuthProvider>
)
