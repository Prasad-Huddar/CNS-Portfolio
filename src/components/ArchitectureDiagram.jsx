import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Monitor,
  Server,
  Database,
  Lock,
  KeyRound,
  FileSignature,
  ShieldCheck,
  ArrowDown,
  ArrowRight,
  Info,
  Play,
  Pause,
} from 'lucide-react';

const ARCH_LAYERS = [
  {
    id: 'client',
    title: 'LAYER 1: CLIENT (BROWSER)',
    subtitle: 'HTML5 · CSS3 · JavaScript · Bootstrap 5',
    icon: Monitor,
    badgeClass: 'theme-badge-blue',
    nodes: [
      {
        id: 'reg-login',
        label: 'Registration & Login',
        route: '/register · /login',
        desc: 'Submits credentials over HTTPS/TLS 1.3 with CSRF token protection; the backend verifies passwords using salted PBKDF2-HMAC-SHA256.',
      },
      {
        id: 'catalogue',
        label: 'Product Catalogue',
        route: '/products',
        desc: 'Displays public product listings retrieved from SQLite via Flask routes. Accessible to Guests, Customers, and Admins.',
      },
      {
        id: 'cart',
        label: 'Shopping Cart',
        route: '/cart',
        desc: 'Database-backed cart allowing authenticated Customers to add/adjust quantities while the server validates product existence and stock.',
      },
      {
        id: 'checkout',
        label: 'Checkout',
        route: '/checkout',
        desc: 'Initiates order checkout over HTTPS. Authoritative product prices are always calculated server-side from SQLite rather than trusting browser totals.',
      },
      {
        id: 'order-tracking',
        label: 'Order Tracking',
        route: '/orders',
        desc: 'Allows Customers to inspect their own orders and transaction verification status while enforcing ownership checks against IDOR.',
      },
      {
        id: 'crypto-lab',
        label: 'Admin Crypto Lab',
        route: '/admin/crypto-demo',
        desc: 'Admin-only interactive interface triggering live backend demos for AES-256-GCM, RSA-OAEP, RSA-PSS, HMAC-SHA256, tampering, and replay checks.',
      },
    ],
  },
  {
    id: 'server',
    title: 'LAYER 2: APPLICATION SERVER (FLASK)',
    subtitle: 'Python · Flask · Flask-Login · PyCA cryptography',
    icon: Server,
    badgeClass: 'theme-badge-accent',
    nodes: [
      {
        id: 'auth',
        label: 'Authentication',
        route: 'routes/auth.py',
        desc: 'Verifies credentials via PBKDF2-HMAC-SHA256 (128-bit salt, 260,000 iterations) and issues HttpOnly/Secure/SameSite sessions via Flask-Login.',
      },
      {
        id: 'rbac',
        label: 'Role-Based Access Control',
        route: 'Guest · Customer · Admin',
        desc: 'Enforces least privilege across routes. Missing credentials trigger HTTP 401; unauthorized role access triggers HTTP 403 and logs a security event.',
      },
      {
        id: 'txn-service',
        label: 'Transaction Service',
        route: 'services/order_service.py',
        desc: 'Recalculates totals from trusted database product prices, verifies stock, coordinates package verification, and records confirmed orders.',
      },
      {
        id: 'crypto-services',
        label: 'Cryptographic Services',
        route: 'services/crypto/*',
        desc: 'Modular PyCA cryptography services: AES-256-GCM (aes_encryption.py), RSA-OAEP (rsa_encryption.py), RSA-PSS (digital_signature.py), and HMAC-SHA256 (integrity.py).',
      },
      {
        id: 'replay-protection',
        label: 'Replay Protection',
        route: 'transaction_security.py',
        desc: 'Validates UUIDv4 transaction IDs, ±300s timestamp freshness, and atomically records 128-bit nonces via consume_nonce_atomically().',
      },
      {
        id: 'security-logging',
        label: 'Security Logging',
        route: 'SecurityLog + HMAC',
        desc: 'Records failed logins, HTTP 403 denials, tampering failures, and replay rejections, computing HMAC-SHA256 integrity tags with hmac_secret.key.',
      },
    ],
  },
  {
    id: 'database',
    title: 'LAYER 3: DATABASE (SQLITE)',
    subtitle: 'SQLAlchemy ORM · Parameterized Queries · instance/',
    icon: Database,
    badgeClass: 'theme-badge-violet',
    nodes: [
      {
        id: 'users-roles',
        label: 'Users & Roles',
        route: 'User Model',
        desc: 'Stores user identity, email, salted PBKDF2 password digest, assigned role, and registered public key metadata—never plaintext passwords.',
      },
      {
        id: 'products',
        label: 'Products',
        route: 'Product Model',
        desc: 'Holds product name, description, authoritative unit price, available stock, and category used for server-side price recalculation.',
      },
      {
        id: 'orders',
        label: 'Orders',
        route: 'Order / OrderItem',
        desc: 'Links each order to its owning user ID, ordered items, quantities, server-computed totals, and fulfilment status.',
      },
      {
        id: 'transactions',
        label: 'Transactions',
        route: 'Transaction Model',
        desc: 'Persists transaction UUID, ciphertext/package metadata, verification state, and HMAC-SHA256 integrity value for selected stored records.',
      },
      {
        id: 'consumed-nonces',
        label: 'Consumed Nonces',
        route: 'ConsumedNonce Table',
        desc: 'Enforces database-level uniqueness on consumed 128-bit nonces and transaction IDs so concurrent duplicate submissions cannot both succeed.',
      },
      {
        id: 'security-logs',
        label: 'Security Logs',
        route: 'SecurityLog Table',
        desc: 'Stores timestamped security audit events alongside HMAC-SHA256 verification values so unauthorized log edits can be detected.',
      },
    ],
  },
];

const HYBRID_NODES = [
  {
    id: 'h-data',
    stepGroup: 0,
    label: 'Transaction Data',
    sub: 'Order items, UUID, timestamp, nonce',
    preview: 'payload = {"item":"Laptop Bag","qty":1,"nonce":"9f4b2a..."}',
    detail: 'Structured transaction payload containing order reference, UUIDv4 transaction ID, UTC timestamp, and 128-bit replay nonce.',
  },
  {
    id: 'h-aes',
    stepGroup: 1,
    label: 'AES-256-GCM Encryption',
    sub: 'Fresh 256-bit key + 96-bit nonce',
    preview: 'encrypt_aes_gcm(key_256bit, nonce_96bit, payload)',
    detail: 'Encrypts transaction data efficiently using AES-256 in Galois/Counter Mode with a fresh per-transaction symmetric key and unique 96-bit nonce.',
  },
  {
    id: 'h-cipher',
    stepGroup: 2,
    label: 'Ciphertext + Auth Tag',
    sub: 'Encrypted payload + 128-bit GCM tag',
    preview: 'ct: "8e2a91f4c7..." | tag: "d41b88c0a21e..."',
    detail: 'Produces confidentiality-protected ciphertext plus a 128-bit authentication tag that fails decryption if a single byte is tampered with.',
  },
  {
    id: 'h-key',
    stepGroup: 0,
    label: 'Random AES Key',
    sub: '256-bit (32-byte) ephemeral secret',
    preview: 'aes_key = os.urandom(32)  # fresh per checkout',
    detail: 'Generated fresh for each transaction so a GCM nonce is never reused with the same symmetric key.',
  },
  {
    id: 'h-rsa-oaep',
    stepGroup: 1,
    label: 'RSA-OAEP Key Wrapping',
    sub: 'Server RSA-3072 Public Key + SHA-256',
    preview: 'wrap_aes_key(server_rsa3072_pub, aes_key, OAEP_SHA256)',
    detail: 'Asymmetric OAEP padding wraps the 256-bit AES key using the server’s public key; only the server’s private key in instance/keys can unwrap it.',
  },
  {
    id: 'h-enc-key',
    stepGroup: 2,
    label: 'Encrypted AES Key',
    sub: 'Protected key transport blob',
    preview: 'wrapped_key (384 bytes): "a17f3c92b0e4..."',
    detail: 'Safely carries the ephemeral AES key alongside the ciphertext without ever exposing the symmetric key in plaintext.',
  },
  {
    id: 'h-combine',
    stepGroup: 3,
    label: 'Combine Protected Components',
    sub: 'Metadata + Ciphertext + Tag + Wrapped Key',
    preview: 'pkg = {txn_id, ts, nonce, ct, tag, wrapped_key}',
    detail: 'Combines ciphertext, GCM tag, wrapped AES key, and freshness metadata into a unified transaction package.',
  },
  {
    id: 'h-pss',
    stepGroup: 4,
    label: 'RSA-PSS Digital Signature',
    sub: 'RSA-3072 · PSS · SHA-256 · MGF1',
    preview: 'sig = sign_transaction_package(client_priv_key, pkg)',
    detail: 'Signs the combined transaction package with the registered client signing private key so the server verifies origin and package integrity before decrypting.',
  },
  {
    id: 'h-package',
    stepGroup: 5,
    label: 'Secure Transaction Package',
    sub: 'Confidential · Authenticated · Signed',
    preview: 'secure_pkg = { ...pkg, signature: "4b99fe01..." }',
    detail: 'Complete hybrid-protected package ready for transport.',
  },
  {
    id: 'h-tls',
    stepGroup: 6,
    label: 'TLS 1.3 Transmission',
    sub: 'HTTPS Encrypted Channel (dev :5443)',
    preview: 'POST https://127.0.0.1:5443/checkout [TLSv1.3]',
    detail: 'Transmitted over TLS 1.3 with certificate validation, providing defence in depth across both channel and application payload layers.',
  },
];

const HYBRID_STAGE_MAP = [
  HYBRID_NODES[0], // 0: inputs
  HYBRID_NODES[1], // 1: encrypt + wrap
  HYBRID_NODES[2], // 2: outputs
  HYBRID_NODES[6], // 3: combine
  HYBRID_NODES[7], // 4: sign
  HYBRID_NODES[8], // 5: package
  HYBRID_NODES[9], // 6: TLS
];

export default function ArchitectureDiagram() {
  const [selectedNode, setSelectedNode] = useState(ARCH_LAYERS[1].nodes[3]);
  const [hybridPhase, setHybridPhase] = useState(0);
  const [hybridAuto, setHybridAuto] = useState(true);
  const [manualNode, setManualNode] = useState(null);

  useEffect(() => {
    if (!hybridAuto) return undefined;
    const id = setInterval(() => {
      setHybridPhase((p) => (p + 1) % HYBRID_STAGE_MAP.length);
    }, 2000);
    return () => clearInterval(id);
  }, [hybridAuto]);

  const selectedHybrid = manualNode || HYBRID_STAGE_MAP[hybridPhase];

  const handleHybridClick = (node) => {
    setHybridAuto(false);
    setManualNode(node);
    setHybridPhase(node.stepGroup);
  };

  const toggleHybridAuto = () => {
    setManualNode(null);
    setHybridAuto((v) => !v);
  };

  return (
    <div className="space-y-14">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono theme-accent uppercase tracking-wider flex items-center gap-2">
            <Info className="w-4 h-4" />
            Click any component below to inspect its security role
          </div>
          <div className="text-xs font-mono theme-text-muted">
            3-Tier Architecture · Defence in Depth
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            {ARCH_LAYERS.map((layer, idx) => {
              const LayerIcon = layer.icon;
              return (
                <div key={layer.id}>
                  <div className="glass-card rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${layer.badgeClass}`}>
                          <LayerIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold font-display theme-text tracking-wide">
                            {layer.title}
                          </h3>
                          <p className="text-[11px] font-mono theme-text-muted">{layer.subtitle}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {layer.nodes.map((node) => {
                        const active = selectedNode?.id === node.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => setSelectedNode(node)}
                            className={`text-left px-3.5 py-2.5 rounded-xl border ${
                              active
                                ? 'theme-badge-accent'
                                : 'theme-subtle theme-border theme-text hover:opacity-85'
                            }`}
                          >
                            <div className="text-xs font-semibold leading-snug theme-text">{node.label}</div>
                            <div className="text-[10px] font-mono theme-text-muted mt-1 truncate">
                              {node.route}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Inline detail on smaller screens so users don't need to scroll */}
                    {selectedNode && layer.nodes.some((n) => n.id === selectedNode.id) && (
                      <div className="lg:hidden mt-4 rounded-xl theme-subtle border theme-border p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold theme-text">{selectedNode.label}</span>
                          <span className="text-[10px] font-mono theme-accent-blue">{selectedNode.route}</span>
                        </div>
                        <p className="text-xs theme-text-sec leading-relaxed">{selectedNode.desc}</p>
                      </div>
                    )}
                  </div>

                  {idx < ARCH_LAYERS.length - 1 && (
                    <div className="flex items-center justify-center py-2">
                      <div className="flex items-center gap-3 px-4 py-1.5 rounded-full glass-card text-xs font-mono theme-accent">
                        <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                        <span>
                          {idx === 0
                            ? 'Client → Application Server: HTTPS / TLS 1.3'
                            : 'Application Server → Database: SQLAlchemy / Parameterized SQL'}
                        </span>
                        <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <AnimatePresence mode="wait">
              {selectedNode && (
                <motion.div
                  key={selectedNode.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="glass-card rounded-2xl p-6"
                >
                  <div className="text-[11px] font-mono uppercase tracking-wider theme-accent mb-1">
                    Component Inspector
                  </div>
                  <h4 className="text-xl font-bold font-display theme-text">
                    {selectedNode.label}
                  </h4>
                  <div className="mt-2 inline-block px-2.5 py-1 rounded-md theme-subtle border theme-border text-xs font-mono theme-accent-blue">
                    {selectedNode.route}
                  </div>
                  <p className="mt-4 text-sm theme-text-sec leading-relaxed">
                    {selectedNode.desc}
                  </p>
                  <div className="mt-5 pt-4 border-t theme-border text-xs theme-text-muted">
                    Private keys and <code className="theme-accent">hmac_secret.key</code> remain inside the server <code className="theme-accent">instance/</code> directory, outside public static assets.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Animated Hybrid Key Management Pipeline */}
      <div className="glass-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider theme-accent">
              Hybrid Key Management Pipeline · Live Flow Simulation
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-display theme-text mt-1">
              AES-256-GCM Protects Data · RSA-OAEP Protects the AES Key · RSA-PSS Signs the Package
            </h3>
          </div>
          <button
            type="button"
            onClick={toggleHybridAuto}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full theme-badge-accent text-xs font-mono"
          >
            {hybridAuto ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {hybridAuto ? 'Pause Pipeline' : 'Auto-Simulate'}
          </button>
        </div>

        <div className="space-y-4">
          {/* Data Branch */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
            {HYBRID_NODES.slice(0, 3).map((node, i) => {
              const active = manualNode
                ? manualNode.id === node.id
                : hybridPhase === node.stepGroup;
              const passed = !manualNode && hybridPhase > node.stepGroup;
              return (
                <div key={node.id} className="contents">
                  <motion.button
                    type="button"
                    onClick={() => handleHybridClick(node)}
                    animate={{ scale: active ? 1.02 : 1 }}
                    transition={{ duration: 0.25 }}
                    className={`p-4 rounded-xl border text-left ${
                      active
                        ? 'theme-badge-accent'
                        : passed
                        ? 'theme-badge-success border theme-border'
                        : 'theme-subtle theme-border hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-mono theme-accent-blue mb-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Data Branch</span>
                    </div>
                    <div className="text-sm font-semibold theme-text">{node.label}</div>
                    <div className="text-[11px] font-mono theme-text-muted mt-1">{node.sub}</div>
                  </motion.button>
                  {i < 2 && (
                    <div className="hidden md:flex justify-center theme-accent-blue">
                      <motion.div
                        animate={
                          active ? { x: [0, 6, 0], opacity: [0.5, 1, 0.5] } : { x: 0, opacity: 0.7 }
                        }
                        transition={{ duration: 0.9, repeat: active ? Infinity : 0 }}
                      >
                        <ArrowRight className="w-5 h-5" />
                      </motion.div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Key Branch */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
            {HYBRID_NODES.slice(3, 6).map((node, i) => {
              const active = manualNode
                ? manualNode.id === node.id
                : hybridPhase === node.stepGroup;
              const passed = !manualNode && hybridPhase > node.stepGroup;
              return (
                <div key={node.id} className="contents">
                  <motion.button
                    type="button"
                    onClick={() => handleHybridClick(node)}
                    animate={{ scale: active ? 1.02 : 1 }}
                    transition={{ duration: 0.25 }}
                    className={`p-4 rounded-xl border text-left ${
                      active
                        ? 'theme-badge-accent'
                        : passed
                        ? 'theme-badge-success border theme-border'
                        : 'theme-subtle theme-border hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-mono theme-accent mb-1">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Key Branch</span>
                    </div>
                    <div className="text-sm font-semibold theme-text">{node.label}</div>
                    <div className="text-[11px] font-mono theme-text-muted mt-1">{node.sub}</div>
                  </motion.button>
                  {i < 2 && (
                    <div className="hidden md:flex justify-center theme-accent">
                      <motion.div
                        animate={
                          active ? { x: [0, 6, 0], opacity: [0.5, 1, 0.5] } : { x: 0, opacity: 0.7 }
                        }
                        transition={{ duration: 0.9, repeat: active ? Infinity : 0 }}
                      >
                        <ArrowRight className="w-5 h-5" />
                      </motion.div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-center py-1">
            <motion.div
              animate={hybridPhase === 3 ? { y: [0, 4, 0] } : { y: 0 }}
              transition={{ duration: 0.9, repeat: hybridPhase === 3 ? Infinity : 0 }}
              className="flex items-center gap-2 px-4 py-1 rounded-full theme-subtle border theme-border text-xs font-mono theme-text-sec"
            >
              <ArrowDown className="w-3.5 h-3.5 theme-accent-violet" />
              <span>Combine Ciphertext + Auth Tag + Encrypted AES Key</span>
            </motion.div>
          </div>

          {/* Stages 1–4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HYBRID_NODES.slice(6).map((node, i) => {
              const active = manualNode
                ? manualNode.id === node.id
                : hybridPhase === node.stepGroup;
              const passed = !manualNode && hybridPhase > node.stepGroup;
              const Icon = i === 1 ? FileSignature : ShieldCheck;
              return (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={() => handleHybridClick(node)}
                  animate={{ scale: active ? 1.02 : 1 }}
                  transition={{ duration: 0.25 }}
                  className={`p-4 rounded-xl border text-left ${
                    active
                      ? 'theme-badge-accent'
                      : passed
                      ? 'theme-badge-success border theme-border'
                      : 'theme-subtle theme-border hover:opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-mono theme-accent-violet mb-1">
                    <Icon className="w-3.5 h-3.5" />
                    <span>Stage {i + 1}</span>
                  </div>
                  <div className="text-sm font-semibold theme-text">{node.label}</div>
                  <div className="text-[11px] font-mono theme-text-muted mt-1">{node.sub}</div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Live Data Transformation Box */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedHybrid.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="mt-6 rounded-xl theme-subtle border theme-border p-4 space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-mono theme-accent uppercase tracking-wider">
                Active Stage: {selectedHybrid.label}
              </div>
              <span className="px-3 py-1 rounded-md glass-card text-xs font-mono theme-text-sec">
                {selectedHybrid.sub}
              </span>
            </div>
            <p className="text-sm theme-text-sec leading-relaxed">{selectedHybrid.detail}</p>
            <div className="rounded-lg glass-card px-3.5 py-2 font-mono text-xs theme-accent break-all">
              {selectedHybrid.preview}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
