import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Web3Provider } from './context/Web3Context';
import Landing from './pages/Landing';
import DashboardRouter from './pages/DashboardRouter';

export default function App() {
  return (
    <Web3Provider>
      <Router>
        <div className="min-h-screen bg-[#F5F5F3] text-zinc-900 font-sans selection:bg-black selection:text-white">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/app/*" element={<DashboardRouter />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </Web3Provider>
  );
}