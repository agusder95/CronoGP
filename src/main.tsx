import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'
import { startPwa } from './app/pwaRegistration'
import './app/styles.css'

const root = document.getElementById('root')

if (root === null) {
  throw new Error('Falta el elemento raíz de CronoGP.')
}

startPwa()

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
