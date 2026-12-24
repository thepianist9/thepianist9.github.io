import { createRoot } from 'react-dom/client'
import { App } from './App'
import { hasWebGL } from './cine/gl'
import './cinema.css'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
scrollTo(0, 0)
document.documentElement.classList.toggle('no-webgl', !hasWebGL())

createRoot(document.getElementById('root')).render(<App />)
