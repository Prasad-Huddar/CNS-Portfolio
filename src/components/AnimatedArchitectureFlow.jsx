import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Pause, Play, X, ShieldCheck, Lock, Database, ArrowRight } from 'lucide-react';

const TRACE_SCENARIOS = {
  checkout: {
    label: 'Checkout Flow (Hybrid Crypto)',
    phases: [
      {
        id: 0,
        label: '1 · Client → Flask (TLS 1.3)',
        packetLabel: 'POST /checkout (TLS 1.3)',
        detail: 'Authenticated customer submits checkout over HTTPS (TLS 1.3); server never trusts browser-side prices.',
      },
      {
        id: 1,
        label: '2 · AES-256-GCM + RSA-OAEP',
        packetLabel: 'CT + Tag | Wrapped AES Key',
        detail: 'Fresh 256-bit AES key encrypts payload (96-bit nonce, 128-bit tag) while RSA-OAEP-3072 wraps the AES key.',
      },
      {
        id: 2,
        label: '3 · RSA-PSS Signed Package',
        packetLabel: 'Signed Package → TLS 1.3',
        detail: 'Ciphertext, GCM tag, and wrapped AES key are combined and signed with RSA-PSS before TLS 1.3 transport.',
      },
      {
        id: 3,
        label: '4 · Flask Verify → SQLite Persist',
        packetLabel: 'SQLAlchemy INSERT + HMAC',
        detail: 'Flask verifies RBAC, nonce, RSA-PSS, and GCM tag; recalculates price from SQLite and stores HMAC-protected records.',
      },
    ],
  },
  login: {
    label: 'Login Flow (PBKDF2 + Session)',
    phases: [
      {
        id: 0,
        label: '1 · Browser Submits Credentials',
        packetLabel: 'POST /login + CSRF (TLS 1.3)',
        detail: 'Browser sends email, password, and CSRF token inside an encrypted TLS 1.3 connection.',
      },
      {
        id: 1,
        label: '2 · PBKDF2-HMAC-SHA256 Check',
        packetLabel: '128-bit Salt · 260,000 iters',
        detail: 'Flask authentication service fetches user salt from SQLite and derives PBKDF2 digest to compare safely.',
      },
      {
        id: 2,
        label: '3 · Flask-Login Session Issued',
        packetLabel: 'HttpOnly · Secure · SameSite',
        detail: 'Authenticated session cookie is issued with RBAC role binding (Customer or Admin).',
      },
      {
        id: 3,
        label: '4 · SecurityLog + HMAC Stored',
        packetLabel: 'LOGIN_SUCCESS + HMAC-SHA256',
        detail: 'Login event is persisted into SQLite SecurityLog protected by server-side hmac_secret.key.',
      },
    ],
  },
  admin: {
    label: 'Admin Crypto Lab (RBAC)',
    phases: [
      {
        id: 0,
        label: '1 · Admin Opens Crypto Lab',
        packetLabel: 'GET /admin/crypto-demo',
        detail: 'Admin browser requests /admin/crypto-demo over TLS 1.3; non-admin customers receive HTTP 403.',
      },
      {
        id: 1,
        label: '2 · Backend Crypto Primitives Run',
        packetLabel: 'AES-GCM · OAEP · PSS · HMAC',
        detail: 'Flask executes real backend cryptographic functions in services/crypto/* without exposing private keys.',
      },
      {
        id: 2,
        label: '3 · Replay & Tamper Demos',
        packetLabel: 'consume_nonce_atomically() ×2',
        detail: 'Second nonce submission is rejected by SQLite uniqueness; tampered ciphertext fails GCM tag check.',
      },
      {
        id: 3,
        label: '4 · Audit Trail Persisted',
        packetLabel: 'ConsumedNonce + SecurityLog',
        detail: 'SQLAlchemy writes consumed nonces and HMAC-signed security audit logs to SQLite.',
      },
    ],
  },
};

function DiagramCanvas({ phase, scenarioKey }) {
  const isCheckout = scenarioKey === 'checkout';
  const isTlsActive = phase === 0 || phase === 2;
  const isDbActive = phase === 3 || (scenarioKey === 'login' && phase === 1);
  const isHybridActive = isCheckout && (phase === 1 || phase === 2);
  const isPackageActive = isCheckout && phase === 2;

  const activeScenario = TRACE_SCENARIOS[scenarioKey];
  const packetText = activeScenario.phases[phase]?.packetLabel || '';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1280 515"
      className="w-full h-auto rounded-lg select-none"
      fontFamily="Inter, Segoe UI, Arial, sans-serif"
    >
      <defs>
        <marker id="arch-arrow-r" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#0284C7" />
        </marker>
        <marker id="arch-arrow-l" viewBox="0 0 10 10" refX="1.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 10 1.2 L 1 5 L 10 8.8 z" fill="#0284C7" />
        </marker>
      </defs>

      <rect width="1280" height="515" fill="#FFFFFF" />

      {/* Animated Status Pill at top */}
      <rect x="16" y="8" width="1248" height="28" rx="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
      <circle cx="34" cy="22" r="5" fill="#10B981" />
      <text x="48" y="26.5" fontSize="12.5" fontWeight="700" fill="#0F2744">
        LIVE TRACE: {activeScenario.label.toUpperCase()}
      </text>
      <text x="1248" y="26.5" textAnchor="end" fontSize="12" fontWeight="600" fill="#0369A1">
        Active Packet: {packetText}
      </text>

      {/* Top Row: Box 1 Client */}
      <motion.rect
        x="16"
        y="48"
        width="320"
        height="172"
        rx="6"
        fill={phase === 0 ? '#DBEAFE' : '#EBF3FB'}
        stroke={phase === 0 ? '#0284C7' : '#0F2744'}
        strokeWidth={phase === 0 ? 3 : 2}
        animate={{ y: phase === 0 ? 46 : 48 }}
        transition={{ duration: 0.25 }}
      />
      <text x="176" y="84" textAnchor="middle" fontSize="16.5" fontWeight="700" fill="#0F2744">CLIENT (BROWSER)</text>
      <text x="176" y="114" textAnchor="middle" fontSize="15" fill="#1E293B">Register / Login</text>
      <text x="176" y="139" textAnchor="middle" fontSize="15" fill="#1E293B">Products / Cart</text>
      <text x="176" y="164" textAnchor="middle" fontSize="15" fill="#1E293B">Checkout, order status</text>
      <text x="176" y="189" textAnchor="middle" fontSize="15" fill="#1E293B">Admin Crypto Lab</text>

      {/* Connector 1: TLS 1.3 / HTTPS with flowing dash animation */}
      <line x1="342" y1="134" x2="454" y2="134" stroke="#93C5FD" strokeWidth="4" />
      <motion.line
        x1="342"
        y1="134"
        x2="454"
        y2="134"
        stroke="#0284C7"
        strokeWidth="3"
        strokeDasharray="10 8"
        animate={{ strokeDashoffset: [0, -36] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        markerStart="url(#arch-arrow-l)"
        markerEnd="url(#arch-arrow-r)"
      />
      <text x="398" y="116" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369A1">TLS 1.3</text>
      <text x="398" y="160" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369A1">HTTPS</text>
      {isTlsActive && (
        <motion.g
          animate={{ x: [0, 88, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect x="346" y="123" width="22" height="22" rx="11" fill="#0284C7" />
          <text x="357" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">🔒</text>
        </motion.g>
      )}

      {/* Box 2: Application Server */}
      <motion.rect
        x="460"
        y="48"
        width="360"
        height="172"
        rx="6"
        fill={phase === 1 || phase === 3 ? '#DBEAFE' : '#EBF3FB'}
        stroke={phase === 1 || phase === 3 ? '#0284C7' : '#0F2744'}
        strokeWidth={phase === 1 || phase === 3 ? 3 : 2}
        animate={{ y: phase === 1 || phase === 3 ? 46 : 48 }}
        transition={{ duration: 0.25 }}
      />
      <text x="640" y="84" textAnchor="middle" fontSize="16.5" fontWeight="700" fill="#0F2744">APPLICATION SERVER (FLASK)</text>
      <text x="640" y="114" textAnchor="middle" fontSize="15" fill="#1E293B">Authentication + RBAC</text>
      <text x="640" y="139" textAnchor="middle" fontSize="15" fill="#1E293B">Transaction / order service</text>
      <text x="640" y="164" textAnchor="middle" fontSize="15" fill="#1E293B">Crypto + replay checks</text>
      <text x="640" y="189" textAnchor="middle" fontSize="15" fill="#1E293B">Security logging</text>

      {/* Connector 2: SQLAlchemy / SQL with flowing dash */}
      <line x1="826" y1="134" x2="938" y2="134" stroke="#93C5FD" strokeWidth="4" />
      <motion.line
        x1="826"
        y1="134"
        x2="938"
        y2="134"
        stroke="#0284C7"
        strokeWidth="3"
        strokeDasharray="10 8"
        animate={{ strokeDashoffset: [0, -36] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        markerStart="url(#arch-arrow-l)"
        markerEnd="url(#arch-arrow-r)"
      />
      <text x="882" y="116" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369A1">SQLAlchemy</text>
      <text x="882" y="160" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369A1">SQL</text>
      {isDbActive && (
        <motion.circle
          r="7"
          cy="134"
          fill="#059669"
          animate={{ cx: [834, 930, 834] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Box 3: Database */}
      <motion.rect
        x="944"
        y="48"
        width="320"
        height="172"
        rx="6"
        fill={isDbActive ? '#ECFDF5' : '#EBF3FB'}
        stroke={isDbActive ? '#059669' : '#0F2744'}
        strokeWidth={isDbActive ? 3 : 2}
        animate={{ y: isDbActive ? 46 : 48 }}
        transition={{ duration: 0.25 }}
      />
      <text x="1104" y="84" textAnchor="middle" fontSize="16.5" fontWeight="700" fill="#0F2744">DATABASE (SQLITE)</text>
      <text x="1104" y="114" textAnchor="middle" fontSize="15" fill="#1E293B">Users / roles</text>
      <text x="1104" y="139" textAnchor="middle" fontSize="15" fill="#1E293B">Products / orders</text>
      <text x="1104" y="164" textAnchor="middle" fontSize="15" fill="#1E293B">Transactions, nonces</text>
      <text x="1104" y="189" textAnchor="middle" fontSize="15" fill="#1E293B">Security logs</text>

      {/* Hybrid Key Management Title */}
      <text x="16" y="264" fontSize="15" fontWeight="700" fill="#0369A1" letterSpacing="0.3">
        HYBRID KEY MANAGEMENT: AES PROTECTS THE DATA, RSA PROTECTS THE AES KEY
      </text>

      {/* Row 1: Transaction Data -> AES-256-GCM -> Ciphertext + tag */}
      <rect x="16" y="284" width="290" height="66" rx="5" fill={isHybridActive ? '#DBEAFE' : '#EBF3FB'} stroke={isHybridActive ? '#0284C7' : '#0F2744'} strokeWidth={isHybridActive ? 2.5 : 2} />
      <text x="161" y="323" textAnchor="middle" fontSize="16" fill="#1E293B">Transaction data</text>

      <line x1="310" y1="317" x2="358" y2="317" stroke="#4A9BE0" strokeWidth="2.6" markerEnd="url(#arch-arrow-r)" />

      <rect x="364" y="284" width="290" height="66" rx="5" fill={isHybridActive && phase === 1 ? '#DBEAFE' : '#EBF3FB'} stroke={isHybridActive && phase === 1 ? '#0284C7' : '#0F2744'} strokeWidth={isHybridActive && phase === 1 ? 3 : 2} />
      <text x="509" y="323" textAnchor="middle" fontSize="16" fontWeight={isHybridActive && phase === 1 ? '700' : '400'} fill="#1E293B">AES-256-GCM</text>

      <line x1="658" y1="317" x2="706" y2="317" stroke="#4A9BE0" strokeWidth="2.6" markerEnd="url(#arch-arrow-r)" />

      <rect x="712" y="284" width="290" height="66" rx="5" fill={isHybridActive ? '#DBEAFE' : '#EBF3FB'} stroke={isHybridActive ? '#0284C7' : '#0F2744'} strokeWidth={isHybridActive ? 2.5 : 2} />
      <text x="857" y="323" textAnchor="middle" fontSize="16" fill="#1E293B">Ciphertext + tag</text>

      <line x1="1006" y1="317" x2="1064" y2="317" stroke="#4A9BE0" strokeWidth="2.6" markerEnd="url(#arch-arrow-r)" />

      {/* Row 2: Random AES key -> RSA-OAEP -> Encrypted AES key */}
      <rect x="16" y="368" width="290" height="66" rx="5" fill={isHybridActive ? '#DBEAFE' : '#EBF3FB'} stroke={isHybridActive ? '#0284C7' : '#0F2744'} strokeWidth={isHybridActive ? 2.5 : 2} />
      <text x="161" y="407" textAnchor="middle" fontSize="16" fill="#1E293B">Random AES key</text>

      <line x1="310" y1="401" x2="358" y2="401" stroke="#4A9BE0" strokeWidth="2.6" markerEnd="url(#arch-arrow-r)" />

      <rect x="364" y="368" width="290" height="66" rx="5" fill={isHybridActive && phase === 1 ? '#DBEAFE' : '#EBF3FB'} stroke={isHybridActive && phase === 1 ? '#0284C7' : '#0F2744'} strokeWidth={isHybridActive && phase === 1 ? 3 : 2} />
      <text x="509" y="407" textAnchor="middle" fontSize="16" fontWeight={isHybridActive && phase === 1 ? '700' : '400'} fill="#1E293B">RSA-OAEP (public key)</text>

      <line x1="658" y1="401" x2="706" y2="401" stroke="#4A9BE0" strokeWidth="2.6" markerEnd="url(#arch-arrow-r)" />

      <rect x="712" y="368" width="290" height="66" rx="5" fill={isHybridActive ? '#DBEAFE' : '#EBF3FB'} stroke={isHybridActive ? '#0284C7' : '#0F2744'} strokeWidth={isHybridActive ? 2.5 : 2} />
      <text x="857" y="407" textAnchor="middle" fontSize="16" fill="#1E293B">Encrypted AES key</text>

      <line x1="1006" y1="401" x2="1064" y2="401" stroke="#4A9BE0" strokeWidth="2.6" markerEnd="url(#arch-arrow-r)" />

      {/* Traveling glowing packets on Hybrid Branches */}
      {isHybridActive && (
        <>
          <motion.circle
            r="6.5"
            cy="317"
            fill="#0284C7"
            animate={{ cx: [305, 1060] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'linear' }}
          />
          <motion.circle
            r="6.5"
            cy="401"
            fill="#0284C7"
            animate={{ cx: [305, 1060] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'linear' }}
          />
        </>
      )}

      {/* Right Dark Box: Secure package */}
      <motion.rect
        x="1070"
        y="284"
        width="194"
        height="150"
        rx="6"
        fill={isPackageActive ? '#0369A1' : '#0F2744'}
        stroke={isPackageActive ? '#38BDF8' : '#0F2744'}
        strokeWidth={isPackageActive ? 3 : 2}
      />
      <text x="1167" y="336" textAnchor="middle" fontSize="16.5" fontWeight="700" fill="#FFFFFF">Secure package</text>
      <text x="1167" y="364" textAnchor="middle" fontSize="15" fill="#E2E8F0">+ RSA-PSS signature</text>
      <text x="1167" y="390" textAnchor="middle" fontSize="15" fill="#E2E8F0">sent over TLS</text>

      {/* Footer Note */}
      <text x="16" y="486" fontSize="14.5" fontStyle="italic" fill="#334155">
        Private keys and the HMAC secret stay in the server instance folder, outside public static assets.
      </text>
    </svg>
  );
}

export default function AnimatedArchitectureFlow() {
  const [scenarioKey, setScenarioKey] = useState('checkout');
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [zoomOpen, setZoomOpen] = useState(false);

  const phases = TRACE_SCENARIOS[scenarioKey].phases;

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setPhase((p) => (p + 1) % phases.length);
    }, 2600);
    return () => clearInterval(id);
  }, [playing, phases.length]);

  const activePhase = phases[phase] || phases[0];

  const switchScenario = (key) => {
    setScenarioKey(key);
    setPhase(0);
    setPlaying(true);
  };

  return (
    <>
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b theme-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider theme-accent">
              System Architecture · Interactive Request Simulator
            </span>
            <p className="text-xs theme-text-muted mt-0.5">
              Choose a flow scenario below to trace live packets between Browser, Flask, and SQLite.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg theme-badge-accent text-xs font-medium"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg theme-subtle border theme-border text-xs font-medium theme-accent hover:opacity-85"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Zoom View
            </button>
          </div>
        </div>

        {/* Scenario Selector + Phase Pills */}
        <div className="px-5 py-3 border-b theme-border theme-subtle space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono theme-text-muted uppercase mr-1">Trace Flow:</span>
            {Object.entries(TRACE_SCENARIOS).map(([key, sc]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchScenario(key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                  scenarioKey === key
                    ? 'theme-btn-primary border-transparent'
                    : 'glass-card theme-text-sec hover:theme-text'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {phases.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhase(item.id);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono border ${
                  phase === item.id
                    ? 'theme-badge-accent'
                    : 'glass-card theme-text-muted hover:theme-text'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6">
          <DiagramCanvas phase={phase} scenarioKey={scenarioKey} />
        </div>

        {/* Live Narrator Strip */}
        <div className="px-5 py-3.5 border-t theme-border theme-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs sm:text-sm theme-text-sec flex items-center gap-2 flex-wrap">
            <ShieldCheck className="w-4 h-4 theme-success shrink-0" />
            <span className="font-mono font-semibold theme-accent">{activePhase.label}:</span>
            <span>{activePhase.detail}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono theme-text-muted shrink-0">
            <Lock className="w-3 h-3 theme-accent" />
            <ArrowRight className="w-3 h-3" />
            <Database className="w-3 h-3 theme-accent-violet" />
            Step {phase + 1}/{phases.length}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-2xl max-w-6xl w-full overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b theme-border flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider theme-accent">
                    System Architecture
                  </div>
                  <div className="text-sm font-semibold theme-text">
                    Live Animated System Architecture ({TRACE_SCENARIOS[scenarioKey].label})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  aria-label="Close diagram preview"
                  className="p-2 rounded-lg theme-subtle border theme-border theme-text-sec hover:theme-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-white p-4 sm:p-6 max-h-[82vh] overflow-auto">
                <DiagramCanvas phase={phase} scenarioKey={scenarioKey} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
