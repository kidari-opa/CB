import { createRoot, hydrateRoot } from 'react-dom/client'
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'
import './style.css'
import App from './App'

const root = document.getElementById('root')
// 배포본에는 미리 그려 둔 HTML이 들어 있어 그 위에 연결합니다.
if (root.hasChildNodes()) hydrateRoot(root, <App />)
else createRoot(root).render(<App />)
