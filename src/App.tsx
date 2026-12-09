import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { LangProvider } from './lib/i18n'
import About from './pages/About'
import Food from './pages/Food'
import Home from './pages/Home'
import Saved from './pages/Saved'
import Travel from './pages/Travel'

// HashRouter keeps every screen working on GitHub Pages, which has no
// server-side routing.
export default function App() {
  return (
    <LangProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/travel" element={<Travel />} />
            <Route path="/food" element={<Food />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </HashRouter>
    </LangProvider>
  )
}
