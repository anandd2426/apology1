import { createRoot } from 'react-dom/client'
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/500.css'
import Book from './Book.jsx'
import Player from './Player.jsx'
import './style.css'
createRoot(document.getElementById('root')).render(<><Book /><Player /></>)
