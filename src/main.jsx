import { createRoot, hydrateRoot } from 'react-dom/client'
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'
import './style.css'
import App from './App'
import Admin from './Admin'
import { legacyDestination, pageForPath } from './pages'

const root = document.getElementById('root')
const page = pageForPath(location.pathname)
function redirectLegacyLink() {
  const target = legacyDestination(location)
  if (target) location.replace(target)
  return Boolean(target)
}

if (/^\/admin\/?$/.test(location.pathname)) {
  // 관리자는 홈 HTML을 공유하지만 공개 화면과 다른 트리입니다.
  createRoot(root).render(<Admin />)
} else if (page && !redirectLegacyLink()) {
  if (page.id === 'home') addEventListener('hashchange', redirectLegacyLink)
  const app = <App page={page} />
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
