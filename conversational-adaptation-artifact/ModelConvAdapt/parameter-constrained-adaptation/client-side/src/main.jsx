import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import { AdapStyleProvider } from './contexts/AdaptiveStylingContext.jsx'
import { LayoutProvider } from './contexts/LayoutContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AdapStyleProvider>
        <LayoutProvider>
          <App />
        </LayoutProvider>
      </AdapStyleProvider>
    </BrowserRouter>
  </StrictMode>,
)
