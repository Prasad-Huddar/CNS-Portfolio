import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';

const loadHome = () => import('./pages/Home');
const loadProjectOverview = () => import('./pages/ProjectOverview');
const loadArchitecture = () => import('./pages/Architecture');
const loadSecurity = () => import('./pages/Security');
const loadWorkflow = () => import('./pages/Workflow');
const loadAttacks = () => import('./pages/Attacks');
const loadImplementation = () => import('./pages/Implementation');
const loadTesting = () => import('./pages/Testing');
const loadTeam = () => import('./pages/Team');
const loadGallery = () => import('./pages/Gallery');

const Home = lazy(loadHome);
const ProjectOverview = lazy(loadProjectOverview);
const Architecture = lazy(loadArchitecture);
const Security = lazy(loadSecurity);
const Workflow = lazy(loadWorkflow);
const Attacks = lazy(loadAttacks);
const Implementation = lazy(loadImplementation);
const Testing = lazy(loadTesting);
const Team = lazy(loadTeam);
const Gallery = lazy(loadGallery);

function RouteLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex items-center gap-3 text-xs font-mono theme-accent">
        <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping" />
        Loading module…
      </div>
    </div>
  );
}

function withSuspense(Component) {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Component />
    </Suspense>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    // Preload page chunks in background so route transitions never stall
    const timer = setTimeout(() => {
      [
        loadProjectOverview,
        loadArchitecture,
        loadSecurity,
        loadWorkflow,
        loadAttacks,
        loadImplementation,
        loadTesting,
        loadTeam,
        loadGallery,
      ].forEach((fn) => fn().catch(() => {}));
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 220);
    }
  }, [location]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={withSuspense(Home)} />
        <Route path="/project" element={withSuspense(ProjectOverview)} />
        <Route path="/architecture" element={withSuspense(Architecture)} />
        <Route path="/security" element={withSuspense(Security)} />
        <Route path="/attacks" element={withSuspense(Attacks)} />
        <Route path="/workflow" element={withSuspense(Workflow)} />
        <Route path="/implementation" element={withSuspense(Implementation)} />
        <Route path="/testing" element={withSuspense(Testing)} />
        <Route path="/team" element={withSuspense(Team)} />
        <Route path="/gallery" element={withSuspense(Gallery)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col theme-page">
          <ScrollProgress />
          <Navbar />
          <div className="flex-1 overflow-x-clip">
            <AnimatedRoutes />
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
