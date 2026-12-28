import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { navigationService } from './platform'
import './index.css'

navigationService.restart()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
