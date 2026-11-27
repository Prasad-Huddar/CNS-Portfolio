import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Pause, Play, X, ShieldCheck, ShieldAlert, CheckCircle2 } from 'lucide-react';

const FLOW_MODES = {
  normal: {
    label: 'Normal Secure Transaction',
    failAtStage: null,
    stages: [
      { id: 0, side: 'CLIENT', packet: 'Session: PBKDF2 Verified', title: 'Authenticate (PBKDF2 login)', detail: 'Customer logs in; password verified via PBKDF2-HMAC-SHA256 (128-bit salt, 260,000 iterations).' },
      { id: 1, side: 'CLIENT', packet: 'Channel: TLS 1.3 Active', title: 'Open HTTPS (TLS 1.3)', detail: 'Browser establishes TLS 1.3 channel and validates server certificate before checkout.' },
      { id: 2, side: 'CLIENT', packet: 'UUIDv4 + Timestamp + Nonce', title: 'Build txn: ID, time, nonce', detail: 'Attaches UUIDv4 transaction ID, UTC timestamp, and fresh 128-bit replay nonce.' },
      { id: 3, side: 'CLIENT', packet: 'Ciphertext + 128-bit Tag', title: 'Encrypt payload (AES-256-GCM)', detail: 'Fresh 256-bit key + 96-bit nonce encrypt payload into ciphertext + 128-bit authentication tag.' },
      { id: 4, side: 'CLIENT', packet: 'AES Key Wrapped (RSA-OAEP)', title: 'Wrap AES key (RSA-OAEP)', detail: 'Server RSA-3072 public key wraps the ephemeral 256-bit AES key securely.' },
      { id: 5, side: 'CLIENT', packet: 'Signed Package (RSA-PSS)', title: 'Sign package (RSA-PSS)', detail: 'Client signing key signs the combined transaction package with RSA-PSS.' },
      { id: 6, side: 'TLS', packet: 'TLS 1.3 Encrypted Capsule', title: 'TLS 1.3 Encrypted Tunnel', detail: 'Signed, hybrid-encrypted package travels across TLS 1.3; sniffers only see opaque TLS records.' },
      { id: 7, side: 'SERVER', packet: 'RBAC: Customer Allowed', title: 'Check auth + RBAC', detail: 'Flask verifies active authenticated session and least-privilege role permissions.' },
      { id: 8, side: 'SERVER', packet: 'Nonce Consumed Atomically', title: 'Validate ID, time, nonce', detail: 'Checks UUIDv4, ±300s timestamp window, and calls consume_nonce_atomically() in SQLite.' },
      { id: 9, side: 'SERVER', packet: 'RSA-PSS Signature VALID', title: 'Verify RSA-PSS signature', detail: 'Verifies package signature using the registered client public key prior to decryption.' },
      { id: 10, side: 'SERVER', packet: 'AES Key Unwrapped', title: 'Unwrap AES key (RSA-OAEP)', detail: 'Server uses its protected RSA-3072 private key to recover the ephemeral AES key.' },
      { id: 11, side: 'SERVER', packet: 'GCM Auth Tag VERIFIED', title: 'Decrypt + verify GCM tag', detail: 'AES-256-GCM decrypts payload and verifies the 128-bit authentication tag against tampering.' },
      { id: 12, side: 'SERVER', packet: 'Order Saved + HMAC-SHA256', title: 'Recalculate price, store + HMAC', detail: 'Recalculates totals from SQLite prices, saves order & logs protected by HMAC-SHA256.' },
    ],
  },
  tamper: {
    label: 'Simulate Tampering Attack',
    failAtStage: 9,
    stages: [
      { id: 0, side: 'CLIENT', packet: 'Session: PBKDF2 Verified', title: 'Authenticate (PBKDF2 login)', detail: 'Customer signs in normally.' },
      { id: 1, side: 'CLIENT', packet: 'Channel: TLS 1.3 Active', title: 'Open HTTPS (TLS 1.3)', detail: 'TLS 1.3 session established.' },
      { id: 2, side: 'CLIENT', packet: 'UUIDv4 + Timestamp + Nonce', title: 'Build txn: ID, time, nonce', detail: 'Transaction metadata generated.' },
      { id: 3, side: 'CLIENT', packet: 'Ciphertext + 128-bit Tag', title: 'Encrypt payload (AES-256-GCM)', detail: 'Payload encrypted with AES-256-GCM.' },
      { id: 4, side: 'CLIENT', packet: 'AES Key Wrapped (RSA-OAEP)', title: 'Wrap AES key (RSA-OAEP)', detail: 'AES key wrapped with server public key.' },
      { id: 5, side: 'CLIENT', packet: 'Signed Package (RSA-PSS)', title: 'Sign package (RSA-PSS)', detail: 'Valid signature attached.' },
      { id: 6, side: 'TLS', packet: '⚠ 1-Byte Tampered in Payload', title: 'Attacker Modifies Package Bytes', detail: 'Simulated attacker alters ciphertext or amount field before verification.' },
      { id: 7, side: 'SERVER', packet: 'RBAC: Customer Allowed', title: 'Check auth + RBAC', detail: 'Session and role checks pass.' },
      { id: 8, side: 'SERVER', packet: 'Freshness Window OK', title: 'Validate ID, time, nonce', detail: 'Freshness checks pass before cryptographic verification.' },
      { id: 9, side: 'SERVER', packet: '✖ REJECTED: RSA-PSS / GCM Mismatch', title: 'Verify RSA-PSS / GCM Tag FAILS', detail: 'Tampered bytes break RSA-PSS signature & AES-GCM tag verification. Transaction is aborted and logged to SecurityLog.' },
    ],
  },
  replay: {
    label: 'Simulate Replay Attack',
    failAtStage: 8,
    stages: [
      { id: 0, side: 'CLIENT', packet: 'Captured Old Request', title: 'Attacker Re-submits Old Package', detail: 'Attacker replays an old, valid encrypted & signed checkout package.' },
      { id: 6, side: 'TLS', packet: 'Replayed Request Sent', title: 'Replayed Package Sent Over HTTPS', detail: 'Even over a valid HTTPS session, the package reuses an already-consumed nonce & transaction ID.' },
      { id: 7, side: 'SERVER', packet: 'RBAC: Session Checked', title: 'Check auth + RBAC', detail: 'Authentication & role checks pass first.' },
      { id: 8, side: 'SERVER', packet: '✖ BLOCKED: Duplicate ConsumedNonce', title: 'Atomic Nonce Check REJECTS Replay', detail: 'consume_nonce_atomically() detects the 128-bit nonce already exists in SQLite ConsumedNonce table and blocks the duplicate order.' },
    ],
  },
};

const CLIENT_BOXES = [
  { stageId: 0, x: 16, l1: 'Authenticate', l2: '(PBKDF2 login)' },
  { stageId: 1, x: 229, l1: 'Open HTTPS', l2: '(TLS 1.3)' },
  { stageId: 2, x: 442, l1: 'Build txn:', l2: 'ID, time, nonce' },
  { stageId: 3, x: 655, l1: 'Encrypt payload', l2: 'AES-256-GCM' },
  { stageId: 4, x: 868, l1: 'Wrap AES key', l2: 'RSA-OAEP' },
  { stageId: 5, x: 1081, l1: 'Sign package', l2: 'RSA-PSS' },
];

const SERVER_BOXES = [
  { stageId: 7, x: 16, l1: 'Check auth', l2: '+ RBAC' },
  { stageId: 8, x: 229, l1: 'Validate ID,', l2: 'time, nonce' },
  { stageId: 9, x: 442, l1: 'Verify RSA-PSS', l2: 'signature' },
  { stageId: 10, x: 655, l1: 'Unwrap AES key', l2: 'RSA-OAEP' },
  { stageId: 11, x: 868, l1: 'Decrypt + verify', l2: 'GCM tag' },
  { stageId: 12, x: 1081, l1: 'Recalculate price,', l2: 'store + HMAC' },
];

function WorkflowCanvas({ activeStageObj, failAtStage, onSelectBoxId }) {
  const stage = activeStageObj.id;
  const isBlocked = failAtStage !== null && stage === failAtStage;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1280 445"
      className="w-full h-auto rounded-lg select-none"
      fontFamily="Inter, Segoe UI, Arial, sans-serif"
    >
      <defs>
        <marker id="wf-anim-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#0284C7" />
        </marker>
      </defs>

      <rect width="1280" height="445" fill="#FFFFFF" />

      {/* Live Packet Telemetry Header */}
      <rect
        x="16"
        y="6"
        width="1247"
        height="28"
        rx="6"
        fill={isBlocked ? '#FFF1F2' : '#F1F5F9'}
        stroke={isBlocked ? '#E11D48' : '#CBD5E1'}
        strokeWidth="1"
      />
      <circle cx="34" cy="20" r="5" fill={isBlocked ? '#E11D48' : '#0284C7'} />
      <text x="48" y="24.5" fontSize="12.5" fontWeight="700" fill={isBlocked ? '#9F1239' : '#0F2744'}>
        {activeStageObj.side} STAGE · {activeStageObj.title}
      </text>
      <text x="1248" y="24.5" textAnchor="end" fontSize="12" fontWeight="700" fill={isBlocked ? '#BE123C' : '#0369A1'}>
        Packet State: {activeStageObj.packet}
      </text>

      <text x="16" y="54" fontSize="14.5" fontWeight="700" fill="#0369A1" letterSpacing="0.3">
        CLIENT: BUILD AND PROTECT THE PACKAGE
      </text>

      {/* Client Boxes */}
      {CLIENT_BOXES.map((box, idx) => {
        const active = stage === box.stageId;
        const done = stage > box.stageId;
        return (
          <g key={box.stageId} onClick={() => onSelectBoxId(box.stageId)} style={{ cursor: 'pointer' }}>
            <rect
              x={box.x}
              y="68"
              width="182"
              height="98"
              rx="5"
              fill={active ? '#DBEAFE' : done ? '#ECFDF5' : '#EBF3FB'}
              stroke={active ? '#0284C7' : done ? '#059669' : '#0F2744'}
              strokeWidth={active ? 3 : 2}
            />
            <text x={box.x + 91} y="110" textAnchor="middle" fontSize="15.5" fontWeight={active ? '700' : '500'} fill="#0F2744">
              {box.l1}
            </text>
            <text x={box.x + 91} y="134" textAnchor="middle" fontSize="14.5" fill="#1E293B">
              {box.l2}
            </text>

            {idx < CLIENT_BOXES.length - 1 && (
              <>
                <line
                  x1={box.x + 185}
                  y1="117"
                  x2={box.x + 209}
                  y2="117"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                  markerEnd="url(#wf-anim-arrow)"
                />
                {active && (
                  <motion.circle
                    r="5.5"
                    cy="117"
                    fill="#0284C7"
                    animate={{ cx: [box.x + 185, box.x + 209] }}
                    transition={{ duration: 0.85, repeat: Infinity }}
                  />
                )}
              </>
            )}
          </g>
        );
      })}

      {/* Down Arrow into TLS Band */}
      <line x1="1172" y1="169" x2="1172" y2="195" stroke="#0284C7" strokeWidth="2.8" markerEnd="url(#wf-anim-arrow)" />

      {/* TLS 1.3 Tunnel Band */}
      <g onClick={() => onSelectBoxId(6)} style={{ cursor: 'pointer' }}>
        <rect
          x="16"
          y="201"
          width="1247"
          height="50"
          rx="5"
          fill={stage === 6 ? '#0369A1' : '#0F2744'}
          stroke={stage === 6 ? '#38BDF8' : '#0F2744'}
          strokeWidth={stage === 6 ? 2.5 : 1}
        />
        {stage === 6 && (
          <motion.g
            initial={{ x: 1080 }}
            animate={{ x: [1080, 40] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect y="208" width="150" height="36" rx="18" fill="#38BDF8" opacity="0.28" />
            <text x="75" y="230" textAnchor="middle" fontSize="12" fontWeight="700" fill="#E0F2FE">
              🔒 TLS PACKET
            </text>
          </motion.g>
        )}
        <text x="640" y="232" textAnchor="middle" fontSize="17" fontWeight="600" fill="#FFFFFF">
          Encrypted transaction package sent over TLS 1.3
        </text>
      </g>

      {/* Down Arrow from TLS Band into Server Row */}
      <line x1="107" y1="254" x2="107" y2="314" stroke="#0284C7" strokeWidth="2.8" markerEnd="url(#wf-anim-arrow)" />
      <text x="130" y="290" fontSize="14.5" fontWeight="700" fill="#0369A1" letterSpacing="0.3">
        SERVER: VERIFY AND DECRYPT
      </text>

      {/* Server Boxes */}
      {SERVER_BOXES.map((box, idx) => {
        const active = stage === box.stageId;
        const failedHere = isBlocked && active;
        const done = !isBlocked && stage > box.stageId;
        return (
          <g key={box.stageId} onClick={() => onSelectBoxId(box.stageId)} style={{ cursor: 'pointer' }}>
            <rect
              x={box.x}
              y="320"
              width="182"
              height="100"
              rx="5"
              fill={failedHere ? '#FFE4E6' : active ? '#DBEAFE' : done ? '#ECFDF5' : '#EBF3FB'}
              stroke={failedHere ? '#E11D48' : active ? '#0284C7' : done ? '#059669' : '#0F2744'}
              strokeWidth={active ? 3 : 2}
            />
            <text
              x={box.x + 91}
              y="364"
              textAnchor="middle"
              fontSize="15.5"
              fontWeight={active ? '700' : '500'}
              fill={failedHere ? '#9F1239' : '#0F2744'}
            >
              {box.l1}
            </text>
            <text
              x={box.x + 91}
              y="388"
              textAnchor="middle"
              fontSize="14.5"
              fill={failedHere ? '#BE123C' : '#1E293B'}
            >
              {box.l2}
            </text>

            {idx < SERVER_BOXES.length - 1 && (
              <>
                <line
                  x1={box.x + 185}
                  y1="370"
                  x2={box.x + 209}
                  y2="370"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                  markerEnd="url(#wf-anim-arrow)"
                />
                {active && !failedHere && (
                  <motion.circle
                    r="5.5"
                    cy="370"
                    fill="#0284C7"
                    animate={{ cx: [box.x + 185, box.x + 209] }}
                    transition={{ duration: 0.85, repeat: Infinity }}
                  />
                )}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function AnimatedTransactionFlow() {
  const [modeKey, setModeKey] = useState('normal');
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [zoomOpen, setZoomOpen] = useState(false);

  const mode = FLOW_MODES[modeKey];
  const stages = mode.stages;
  const activeStageObj = stages[stageIdx] || stages[0];
  const isBlocked = mode.failAtStage !== null && activeStageObj.id === mode.failAtStage;

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setStageIdx((s) => (s + 1) % stages.length);
    }, 1850);
    return () => clearInterval(id);
  }, [playing, stages.length]);

  const switchMode = (key) => {
    setModeKey(key);
    setStageIdx(0);
    setPlaying(true);
  };

  const handleSelectBoxId = (boxStageId) => {
    const idx = stages.findIndex((s) => s.id === boxStageId);
    if (idx !== -1) {
      setPlaying(false);
      setStageIdx(idx);
    }
  };

  return (
    <>
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b theme-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider theme-accent">
              Transaction Flow · Live Security Simulator
            </span>
            <p className="text-xs theme-text-muted mt-0.5">
              Compare a normal protected transaction against simulated tampering and replay attacks.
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

        {/* Simulation Mode Switcher */}
        <div className="px-5 py-2.5 border-b theme-border theme-subtle flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono theme-text-muted uppercase mr-1">Simulation Mode:</span>
          {Object.entries(FLOW_MODES).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => switchMode(key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border ${
                modeKey === key
                  ? key === 'normal'
                    ? 'theme-btn-primary border-transparent'
                    : 'theme-badge-danger border theme-border'
                  : 'glass-card theme-text-sec hover:theme-text'
              }`}
            >
              {key === 'normal' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              {item.label}
            </button>
          ))}
        </div>

        <div className="bg-white p-4 sm:p-6">
          <WorkflowCanvas
            activeStageObj={activeStageObj}
            failAtStage={mode.failAtStage}
            onSelectBoxId={handleSelectBoxId}
          />
        </div>

        <div
          className={`px-5 py-3.5 border-t theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            isBlocked ? 'theme-badge-danger' : 'theme-subtle'
          }`}
        >
          <div className="text-xs sm:text-sm theme-text-sec flex items-start sm:items-center gap-2">
            {isBlocked ? (
              <ShieldAlert className="w-4 h-4 theme-danger shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 theme-success shrink-0 mt-0.5 sm:mt-0" />
            )}
            <div>
              <span className="font-semibold theme-text mr-2">{activeStageObj.title}:</span>
              <span>{activeStageObj.detail}</span>
            </div>
          </div>
          <span className="text-[11px] font-mono theme-text-muted shrink-0">
            Step {stageIdx + 1} / {stages.length}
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
                    Transaction Flow
                  </div>
                  <div className="text-sm font-semibold theme-text">
                    {mode.label} (Client → TLS 1.3 → Server)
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
                <WorkflowCanvas
                  activeStageObj={activeStageObj}
                  failAtStage={mode.failAtStage}
                  onSelectBoxId={handleSelectBoxId}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
