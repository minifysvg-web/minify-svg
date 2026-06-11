import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Header from './components/Header';
import Home from './pages/Home';
import SvgToReact from './pages/SvgToReact';
import FixViewBox from './pages/FixViewBox';
import Pricing from './pages/Pricing';
import Sitemap from './pages/Sitemap';

function AppContent() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header />
      <main>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/tools/svg-to-react" element={<SvgToReact />} />
          <Route path="/tools/fix-svg-viewbox" element={<FixViewBox />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/sitemap" element={<Sitemap />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
      <SpeedInsights />
    </BrowserRouter>
  );
}

export default App;
