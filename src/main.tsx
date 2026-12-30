import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { appUpdateService, navigationService } from './platform'
import './index.css'

navigationService.restart()
appUpdateService.start()
// Fetched ahead, so that the first passage does not change its face while it is being read.
void document.fonts.load("1em 'Literata Variable'")

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
