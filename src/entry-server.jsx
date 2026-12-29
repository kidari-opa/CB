import { renderToString } from 'react-dom/server'
import App from './App'

export const render = page => renderToString(<App page={page} />)
