import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Menu, X, ChevronDown, Lock, ShieldAlert, Cpu, Sun, Moon, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { PROJECT_INFO } from '../data/project';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Project', to: '/project' },
  { label: 'Architecture', to: '/architecture' },
  {
    label: 'Security',
    to: '/security',
    children: [
      { label: 'Cryptographic Concepts', to: '/security', icon: Lock, desc: 'AES-GCM, RSA-OAEP, RSA-PSS, PBKDF2, TLS 1.3' },
      { label: 'Attacks & Defences', to: '/attacks', icon: ShieldAlert, desc: '12 interactive threat models & 15 simulations' },
      { label: 'Tech Stack & Modules', to: '/implementation', icon: Cpu, desc: 'Flask, SQLite, PyCA & portfolio separation' },
    ],
  },
  { label: 'Workflow', to: '/workflow' },
  { label: 'Testing', to: '/testing' },
  { label: 'Team', to: '/team' },
  { label: 'Gallery', to: '/gallery' },
];

function ThemeToggleButton() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border theme-border-strong theme-subtle hover:opacity-90 theme-text"
    >
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-300 ${
          isDark ? 'bg-slate-800 rotate-0' : 'bg-white shadow-sm rotate-180'
        }`}
      >
        {isDark ? <Moon className="w-3.5 h-3.5 text-sky-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
      </span>
      <span className="text-[11px] font-mono font-medium pr-1 hidden sm:inline theme-text">
        {isDark ? 'Dark' : 'Light'}
      </span>
    </button>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [securityDropdown, setSecurityDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setSecurityDropdown(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSecurityDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSecurityActive = ['/security', '/attacks', '/implementation'].includes(location.pathname);

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b theme-nav backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl theme-badge-accent flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-display font-bold text-sm theme-text tracking-tight">
              CNS Portfolio
            </span>
            <span className="block text-[10px] font-mono theme-accent uppercase tracking-wider">
              CNS · KLE Tech 2026–27
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            if (item.children) {
              return (
                <div
                  key={item.label}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setSecurityDropdown(true)}
                  onMouseLeave={() => setSecurityDropdown(false)}
                >
                  <button
                    type="button"
                    onClick={() => setSecurityDropdown((v) => !v)}
                    aria-expanded={securityDropdown}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium ${
                      isSecurityActive
                        ? 'theme-badge-accent'
                        : 'theme-text-sec hover:opacity-80'
                    }`}
                  >
                    {item.label}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${securityDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {securityDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-full pt-2 w-72"
                      >
                        <div className="glass-card rounded-xl p-2 shadow-xl">
                          {item.children.map((sub) => {
                            const SubIcon = sub.icon;
                            return (
                              <NavLink
                                key={sub.to}
                                to={sub.to}
                                className={({ isActive }) =>
                                  `flex items-start gap-3 p-2.5 rounded-lg ${
                                    isActive
                                      ? 'theme-badge-accent'
                                      : 'theme-text-sec hover:theme-subtle'
                                  }`
                                }
                              >
                                <SubIcon className="w-4 h-4 mt-0.5 theme-accent shrink-0" />
                                <div>
                                  <div className="text-sm font-medium leading-snug theme-text">{sub.label}</div>
                                  <div className="text-[11px] theme-text-muted mt-0.5">{sub.desc}</div>
                                </div>
                              </NavLink>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'theme-badge-accent'
                      : 'theme-text-sec hover:theme-subtle'
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton />
          <a
            href={PROJECT_INFO.github.url}
            target="_blank"
            rel="noreferrer"
            aria-label="Open GitHub Repository"
            title="View Project Source on GitHub"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full theme-badge-accent text-xs font-mono font-semibold shadow-sm hover:opacity-90 ring-1 ring-sky-400/30"
          >
            <Github className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <Link
            to="/security#playground"
            className="hidden lg:inline-flex px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium theme-badge-accent hover:opacity-90"
          >
            Crypto Playground
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-lg theme-text-sec hover:theme-subtle"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-t theme-nav backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
              {NAV_LINKS.map((item) =>
                item.children ? (
                  <div key={item.label} className="py-1">
                    <div className="px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider theme-text-muted">
                      {item.label}
                    </div>
                    <div className="pl-2 space-y-1">
                      {item.children.map((sub) => (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          className={({ isActive }) =>
                            `block px-3 py-2 rounded-lg text-sm font-medium ${
                              isActive ? 'theme-badge-accent' : 'theme-text-sec hover:theme-subtle'
                            }`
                          }
                        >
                          {sub.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `block px-3 py-2 rounded-lg text-sm font-medium ${
                        isActive ? 'theme-badge-accent' : 'theme-text-sec hover:theme-subtle'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
