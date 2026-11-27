import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Lock,
  ShieldCheck,
  CheckCircle2,
  MousePointer2,
  Server,
  GlobeLock,
  ShoppingCart,
  KeyRound,
  Package,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';

const VIDEO_SCENES = [
  {
    id: 0,
    tag: '01 · Register',
    timeRange: '00:00 – 00:08',
    durationMs: 8500,
    title: 'Customer Registration, PBKDF2 Password Derivation & RSA Key Setup',
    narration:
      'Step one: a new customer registers on SecureShop over HTTPS. The backend never stores plaintext passwords. Instead, it derives a password hash using PBKDF2-HMAC-SHA256 with a 128-bit random salt and 260,000 iterations, and registers an RSA-3072 signing key for the customer.',
    url: 'https://127.0.0.1:5443/register',
    visualType: 'register',
    packetLabel: 'POST /register [TLS 1.3]',
    status: 'Account + RSA-3072 Key Created',
    pipelineSteps: [
      'Generate unique 128-bit random salt',
      'Run 260,000 × PBKDF2-HMAC-SHA256',
      'Register RSA-3072 public key in SQLite',
    ],
  },
  {
    id: 1,
    tag: '02 · Login',
    timeRange: '00:08 – 00:16',
    durationMs: 8000,
    title: 'Customer Login, CSRF Check & Protected Session Cookie',
    narration:
      'Step two: the customer logs in with their email and password. Flask validates the CSRF token, verifies the PBKDF2 password digest, issues an HttpOnly, Secure, SameSite session cookie via Flask-Login, and writes a LOGIN_SUCCESS audit record protected by HMAC-SHA256.',
    url: 'https://127.0.0.1:5443/login',
    visualType: 'login',
    packetLabel: 'POST /login → Session Issued',
    status: 'Role: CUSTOMER Authenticated',
    pipelineSteps: [
      'Validate CSRF token on POST /login',
      'Verify PBKDF2 digest against stored salt',
      'Save LOGIN_SUCCESS + HMAC-SHA256 tag',
    ],
  },
  {
    id: 2,
    tag: '03 · Catalogue',
    timeRange: '00:16 – 00:25',
    durationMs: 8500,
    title: 'Browsing Product Catalogue & Adding Product to Cart',
    narration:
      'Step three: inside the Product Catalogue, products and live inventory stock are loaded from SQLite using parameterized SQLAlchemy queries. The customer clicks Add to Cart on the Backpack Laptop Bag priced at 1,899 rupees, and the cart counter updates from zero to one.',
    url: 'https://127.0.0.1:5443/products',
    visualType: 'catalogue',
    packetLabel: 'POST /cart/add (item #10)',
    status: 'Cart Updated (1 Item · Stock OK)',
    pipelineSteps: [
      'Query SQLite Product table safely',
      'Verify item #10 exists & stock > 0',
      'Persist item into database-backed cart',
    ],
  },
  {
    id: 3,
    tag: '04 · Cart Guard',
    timeRange: '00:25 – 00:33',
    durationMs: 8500,
    title: 'Shopping Cart Review & Server-Side Price Recalculation',
    narration:
      'Step four: on the Shopping Cart page, the customer reviews the item quantity and proceeds to checkout. Even if an attacker tries to edit the price to 1 rupee in the browser, the Flask order service ignores client prices and recalculates 1,899 rupees directly from SQLite.',
    url: 'https://127.0.0.1:5443/cart',
    visualType: 'cart',
    packetLabel: 'Authoritative Total: ₹1,899.00',
    status: 'Price Manipulation Blocked',
    pipelineSteps: [
      'Fetch authoritative unit price from SQLite',
      'Ignore any tampered client total fields',
      'Confirm order amount = 1 × ₹1,899.00',
    ],
  },
  {
    id: 4,
    tag: '05 · Checkout IDs',
    timeRange: '00:33 – 00:41',
    durationMs: 8000,
    title: 'Checkout Metadata: UUIDv4 Transaction ID, Timestamp & 128-bit Nonce',
    narration:
      'Step five: at checkout, the system prepares anti-replay metadata before encryption. It generates a unique UUIDv4 transaction ID, attaches the current UTC timestamp enforced within a plus or minus 300-second window, and generates a fresh 128-bit random replay nonce.',
    url: 'https://127.0.0.1:5443/checkout',
    visualType: 'checkout',
    packetLabel: 'UUIDv4 + Timestamp + Nonce',
    status: 'Freshness Metadata Attached',
    pipelineSteps: [
      'Assign UUIDv4 transaction identifier',
      'Attach UTC timestamp (±300s tolerance)',
      'Generate 128-bit cryptographic nonce',
    ],
  },
  {
    id: 5,
    tag: '06 · AES + OAEP',
    timeRange: '00:41 – 00:51',
    durationMs: 10000,
    title: 'Hybrid Encryption: AES-256-GCM Payload + RSA-OAEP Key Wrapping',
    narration:
      'Step six: hybrid cryptography protects the checkout payload. A fresh 256-bit AES key and 96-bit GCM nonce encrypt the transaction data into ciphertext plus a 128-bit authentication tag. Next, RSA-OAEP with RSA-3072 and SHA-256 wraps the AES key using the server public key so the AES key never travels in plaintext.',
    url: 'services/crypto/aes_encryption.py + rsa_encryption.py',
    visualType: 'encrypt',
    packetLabel: 'Ciphertext + Tag + Wrapped AES Key',
    status: 'Hybrid Encryption Complete',
    pipelineSteps: [
      'Fresh 256-bit AES key + 96-bit GCM nonce',
      'AES-256-GCM → ciphertext + 128-bit tag',
      'RSA-OAEP-3072 wraps AES key w/ server pubkey',
    ],
  },
  {
    id: 6,
    tag: '07 · Sign & TLS',
    timeRange: '00:51 – 01:00',
    durationMs: 9000,
    title: 'RSA-PSS Digital Signature & Encrypted TLS 1.3 Transmission',
    narration:
      'Step seven: the combined package is signed using RSA-PSS-3072 with SHA-256 and MGF1 to guarantee authenticity and integrity. The signed package is then transmitted inside a TLS 1.3 encrypted tunnel, where Wireshark packet capture sees only opaque TLS application records.',
    url: 'TLSv1.3 · https://127.0.0.1:5443',
    visualType: 'tls',
    packetLabel: 'Signed Package in TLS 1.3',
    status: 'Wireshark Sees Ciphertext Only',
    pipelineSteps: [
      'RSA-PSS signs metadata + ciphertext + key',
      'TLS 1.3 validates server certificate (T07/T08)',
      'Package glides across encrypted HTTPS channel',
    ],
  },
  {
    id: 7,
    tag: '08 · Server Verify',
    timeRange: '01:00 – 01:10',
    durationMs: 10000,
    title: 'Atomic Nonce Check, Signature Verification, Decrypt & Order Receipt',
    narration:
      'Step eight: Flask verifies customer RBAC permissions, then calls consume_nonce_atomically in SQLite to block any replay race. It verifies the RSA-PSS signature, unwraps the AES key with the server private key, verifies the AES-GCM tag, stores the order with HMAC-SHA256, and returns the verified order receipt.',
    url: 'https://127.0.0.1:5443/orders',
    visualType: 'receipt',
    packetLabel: 'Order #F8B07EFF Verified',
    status: 'Order Confirmed + HMAC Stored',
    pipelineSteps: [
      'consume_nonce_atomically() → Unique PASS',
      'Verify RSA-PSS & unwrap AES key (RSA-OAEP)',
      'Verify GCM tag & persist HMAC-SHA256 order',
    ],
  },
  {
    id: 8,
    tag: '09 · Admin & Tests',
    timeRange: '01:10 – 01:19',
    durationMs: 9000,
    title: 'Admin Security Logs, Crypto Lab & 84 Reported Automated Tests',
    narration:
      'Finally, administrators inspect HMAC-verified Security Logs and run live demonstrations inside the Admin Crypto Lab. Across 84 reported pytest tests, 10 official CNS test cases, and 15 attack simulations, tampered bytes, replayed nonces, and unauthorized customer admin access returning HTTP 403 are all caught and logged.',
    url: 'https://127.0.0.1:5443/admin/crypto-demo',
    visualType: 'admin',
    packetLabel: '84 / 84 Reported Tests Passed',
    status: 'Tamper · Replay · 403 Verified',
    pipelineSteps: [
      'Tampered ciphertext → GCM InvalidTag (T04)',
      'Replayed nonce → ConsumedNonce rejected (T05)',
      'Customer on /admin → HTTP 403 Logged (T06)',
    ],
  },
];

function BrowserStageVisual({ scene, playing }) {
  switch (scene.visualType) {
    case 'register':
      return (
        <div className="space-y-2.5 text-xs">
          <div className="text-[11px] font-mono text-sky-300 font-semibold">Create Encrypted SecureShop Account</div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Full Name</span>
            <span className="text-white font-mono">Prasad H</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Password</span>
            <span className="text-emerald-300 font-mono">PBKDF2 (128-bit salt · 260k)</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Identity Key</span>
            <span className="text-sky-300 font-mono">RSA-3072 Public Key Registered</span>
          </div>
        </div>
      );

    case 'login':
      return (
        <div className="space-y-2.5 text-xs">
          <div className="text-[11px] font-mono text-emerald-300 font-semibold">Welcome Back · SecureShop</div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Email</span>
            <span className="text-white font-mono">customer@secureshop.com</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Password</span>
            <span className="text-slate-200 font-mono">••••••••••••</span>
          </div>
          <div className="flex items-center justify-between pt-1 relative">
            <span className="text-[10px] font-mono text-emerald-400">✓ PBKDF2-SHA256 + CSRF</span>
            <span className="px-3 py-1 rounded bg-emerald-600 text-white font-semibold">Sign In Securely</span>
            {playing && (
              <motion.div
                animate={{ x: [-28, -4, -4], y: [10, 2, 2], opacity: [0, 1, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="absolute right-2 bottom-0"
              >
                <MousePointer2 className="w-4 h-4 fill-white text-slate-900" />
              </motion.div>
            )}
          </div>
        </div>
      );

    case 'catalogue':
      return (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-sky-300 font-semibold">Product Catalogue (16 Items)</span>
            <motion.span
              animate={playing ? { scale: [1, 1.15, 1] } : {}}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
            >
              <ShoppingCart className="w-3 h-3" />
              Cart: 1
            </motion.span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-900 border border-sky-500/50 p-2.5 space-y-1.5 relative">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-sky-300">Accessories</span>
                <span className="text-emerald-400">Stock: 999</span>
              </div>
              <div className="font-semibold text-white">Backpack Laptop Bag</div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-white font-bold">₹1,899</span>
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold">
                  + Added
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-2.5 space-y-1.5 opacity-80">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-400">Home</span>
                <span className="text-emerald-400">Stock: 93</span>
              </div>
              <div className="font-semibold text-slate-200">Coffee Mug Set</div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-slate-300">₹799</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                  Add
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'cart':
      return (
        <div className="space-y-2.5 text-xs">
          <div className="text-[11px] font-mono text-sky-300 font-semibold">Shopping Cart · Trusted Pricing Check</div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-sky-400" />
              <div>
                <div className="font-semibold text-white">Backpack Laptop Bag</div>
                <div className="text-[10px] font-mono text-slate-400">Qty: 1 × ₹1,899.00</div>
              </div>
            </div>
            <span className="font-mono font-bold text-emerald-300">₹1,899.00</span>
          </div>
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-[11px] font-mono text-amber-200">
            Tampered browser price (₹1) → Rejected. Server uses SQLite price ₹1,899.00.
          </div>
        </div>
      );

    case 'checkout':
      return (
        <div className="space-y-2 text-xs font-mono">
          <div className="text-[11px] text-sky-300 font-semibold">Generating Anti-Replay Metadata</div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between gap-2">
            <span className="text-slate-400">txn_id (UUIDv4)</span>
            <span className="text-white truncate">f8b07eff-e743-4d61-85a0</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between gap-2">
            <span className="text-slate-400">UTC Timestamp</span>
            <span className="text-sky-300">Valid (±300s window)</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between gap-2">
            <span className="text-slate-400">128-bit Nonce</span>
            <span className="text-emerald-300">9f4b2a11c8e073b2…</span>
          </div>
        </div>
      );

    case 'encrypt':
      return (
        <div className="space-y-2 text-xs font-mono">
          <div className="text-[11px] text-sky-300 font-semibold flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            Hybrid Key Wrapping & Encryption
          </div>
          <div className="rounded-lg bg-slate-900 border border-sky-500/40 px-3 py-2">
            <div className="text-[10px] text-slate-400">AES-256-GCM Ciphertext + 128-bit Tag</div>
            <div className="text-sky-300 truncate mt-0.5">CkpDfCHGsswxZcjyf3xiKdmoIEv57tjWUu…</div>
          </div>
          <div className="rounded-lg bg-slate-900 border border-violet-500/40 px-3 py-2">
            <div className="text-[10px] text-slate-400">RSA-OAEP-3072 Wrapped AES Key (384 B)</div>
            <div className="text-violet-300 truncate mt-0.5">CfQ7Z5hoSxyRvMIbT05W8Iov/EFcpAGY…</div>
          </div>
        </div>
      );

    case 'tls':
      return (
        <div className="space-y-2 text-xs font-mono">
          <div className="text-[11px] text-sky-300 font-semibold">Signed Package → TLS 1.3 Tunnel</div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">RSA-PSS-3072 Sig</span>
            <span className="text-emerald-300">Attached & Verified</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Wireshark Filter</span>
            <span className="text-sky-300">tls → Encrypted Only</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-400">Cert Validation</span>
            <span className="text-emerald-300">Trusted · No MITM</span>
          </div>
        </div>
      );

    case 'receipt':
      return (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-emerald-300 font-semibold flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5" />
              Order Confirmed · #F8B07EFF
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
              VERIFIED
            </span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between font-mono">
            <span className="text-slate-400">Item & Total</span>
            <span className="text-white">Laptop Bag · ₹1,899.00</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between font-mono">
            <span className="text-slate-400">Crypto Badges</span>
            <span className="text-sky-300">AES-256-GCM · RSA-PSS · HMAC</span>
          </div>
        </div>
      );

    case 'admin':
    default:
      return (
        <div className="space-y-2 text-xs font-mono">
          <div className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
            Admin Crypto Lab & Security Audit
          </div>
          <div className="rounded-lg bg-slate-900 border border-emerald-500/30 px-3 py-2 flex justify-between">
            <span className="text-slate-300">SecurityLog HMAC</span>
            <span className="text-emerald-400">HMAC VALID</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-rose-500/30 px-3 py-2 flex justify-between">
            <span className="text-slate-300">Tamper / Replay / 403</span>
            <span className="text-rose-300">ALL BLOCKED</span>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 flex justify-between">
            <span className="text-slate-300">Reported Pytest</span>
            <span className="text-sky-300">84 Passed · 0 Failed</span>
          </div>
        </div>
      );
  }
}

export default function ProjectWalkthroughPlayer() {
  const [hasStarted, setHasStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playerRef = useRef(null);
  const timerRef = useRef(null);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const scene = VIDEO_SCENES[sceneIdx];

  const stopSpeech = () => {
    if (!speechSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    clearInterval(timerRef.current);

    if (!playing) {
      stopSpeech();
      return undefined;
    }

    const activeScene = VIDEO_SCENES[sceneIdx];
    const startTs = Date.now();
    const estimatedDuration = Math.round(activeScene.durationMs / speed);

    setProgress(0);
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTs;
      const pct = Math.min(98, Math.round((elapsed / estimatedDuration) * 100));
      setProgress(pct);
    }, 120);

    let fallbackTimeout = null;
    let cancelled = false;

    const advanceScene = () => {
      if (cancelled) return;
      setProgress(100);
      setTimeout(() => {
        if (cancelled) return;
        setSceneIdx((prev) => (prev + 1) % VIDEO_SCENES.length);
      }, 350);
    };

    if (voiceEnabled && speechSupported) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(activeScene.narration);
        utter.rate = speed;
        utter.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const preferred =
          voices.find((v) => /en[-_](IN|GB|US)/i.test(v.lang) && /natural|google|microsoft/i.test(v.name)) ||
          voices.find((v) => v.lang.startsWith('en'));
        if (preferred) utter.voice = preferred;

        utter.onstart = () => {
          if (!cancelled) setIsSpeaking(true);
        };
        utter.onend = () => {
          if (!cancelled) {
            setIsSpeaking(false);
            advanceScene();
          }
        };
        utter.onerror = () => {
          if (!cancelled) {
            setIsSpeaking(false);
            fallbackTimeout = setTimeout(advanceScene, estimatedDuration);
          }
        };

        window.speechSynthesis.speak(utter);

        fallbackTimeout = setTimeout(() => {
          if (!cancelled && !window.speechSynthesis.speaking) {
            advanceScene();
          }
        }, estimatedDuration + 6500);
      } catch {
        fallbackTimeout = setTimeout(advanceScene, estimatedDuration);
      }
    } else {
      fallbackTimeout = setTimeout(advanceScene, estimatedDuration);
    }

    return () => {
      cancelled = true;
      clearInterval(timerRef.current);
      if (fallbackTimeout) clearTimeout(fallbackTimeout);
      stopSpeech();
    };
  }, [playing, sceneIdx, voiceEnabled, speed]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const handleStartOrTogglePlay = () => {
    if (!hasStarted) setHasStarted(true);
    setPlaying((p) => !p);
  };

  const handleSelectScene = (idx) => {
    setHasStarted(true);
    setSceneIdx(idx);
    setPlaying(true);
  };

  const handleRestart = () => {
    setHasStarted(true);
    setSceneIdx(0);
    setPlaying(true);
  };

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (!document.fullscreenElement) {
      playerRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const overallProgress = Math.round(((sceneIdx + progress / 100) / VIDEO_SCENES.length) * 100);

  return (
    <section id="project-highlights" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div ref={playerRef} className="glass-card rounded-2xl overflow-hidden shadow-xl">
        {/* Video Header Bar */}
        <div className="px-5 py-3.5 border-b theme-border theme-subtle flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md theme-badge-accent text-[11px] font-mono font-semibold">
              <span className={`w-2 h-2 rounded-full ${playing ? 'bg-rose-500 animate-pulse' : 'bg-sky-500'}`} />
              {playing ? 'PLAYING DEMO' : 'DETAILED VIDEO WALKTHROUGH'}
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-bold font-display theme-text">
                Complete E-Commerce & Hybrid Cryptography Video (Text + Voice)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono theme-text-muted">
            {isSpeaking && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full theme-badge-success text-[11px]">
                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                Voice Explaining…
              </span>
            )}
            <span>{scene.timeRange}</span>
          </div>
        </div>

        {/* 16:9 Cinema Stage */}
        <div className="relative bg-[#070D1D] text-slate-100 p-4 sm:p-8 min-h-[450px] flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between gap-3 text-[11px] font-mono text-slate-400 mb-4">
            <span className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-sky-300">
              {scene.tag} · {scene.timeRange}
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-slate-300">
              SecureShop · CNS 2026–2027
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col justify-center space-y-5"
            >
              <div className="text-center max-w-3xl mx-auto">
                <h3 className="text-lg sm:text-2xl font-bold font-display text-white">
                  {scene.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Left: Realistic E-Commerce UI Frame */}
                <div className="lg:col-span-5 rounded-xl bg-[#0D162B] border border-slate-700/80 overflow-hidden shadow-lg relative">
                  <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    </div>
                    <span className="text-sky-300 truncate ml-2">{scene.url}</span>
                  </div>

                  <div className="p-4">
                    <BrowserStageVisual scene={scene} playing={playing} />
                  </div>
                </div>

                {/* Center: Animated Encrypted Transfer */}
                <div className="lg:col-span-2 flex flex-col items-center justify-center py-2 space-y-2">
                  <div className="text-[10px] font-mono text-sky-300 uppercase flex items-center gap-1">
                    <GlobeLock className="w-3.5 h-3.5" />
                    <span>TLS 1.3</span>
                  </div>

                  <div className="w-full relative h-8 flex items-center justify-center">
                    <div className="w-full h-0.5 bg-slate-700" />
                    <motion.div
                      animate={playing ? { x: [-42, 42] } : { x: 0 }}
                      transition={{ duration: 1.6, repeat: playing ? Infinity : 0, ease: 'easeInOut' }}
                      className="absolute px-2.5 py-1 rounded-full bg-sky-500 text-white text-[10px] font-mono font-semibold flex items-center gap-1 shadow"
                    >
                      <Lock className="w-3 h-3" />
                      <span>AES+RSA</span>
                    </motion.div>
                  </div>

                  <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-sky-200 text-center">
                    {scene.packetLabel}
                  </div>
                </div>

                {/* Right: Flask + SQLite Execution Frame */}
                <div className="lg:col-span-5 rounded-xl bg-[#0D162B] border border-slate-700/80 overflow-hidden shadow-lg">
                  <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-violet-300 flex items-center gap-1.5">
                      <Server className="w-3.5 h-3.5" />
                      FLASK & SQLITE PIPELINE
                    </span>
                    <span className="text-emerald-400">{scene.status}</span>
                  </div>

                  <div className="p-4 space-y-2.5">
                    {scene.pipelineSteps.map((step, i) => (
                      <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.22 }}
                        className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-xs font-mono text-slate-200 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{step}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Closed Captions Bar */}
          <div className="mt-6 rounded-xl bg-black/75 border border-slate-800 px-4 py-3 text-center">
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed max-w-4xl mx-auto">
              <span className="font-mono text-sky-400 mr-2">[Narrator]:</span>
              {scene.narration}
            </p>
          </div>

          {!hasStarted && (
            <div className="absolute inset-0 bg-[#050914]/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center z-10">
              <button
                type="button"
                onClick={handleStartOrTogglePlay}
                className="group inline-flex flex-col items-center gap-3 focus:outline-none"
              >
                <span className="w-16 h-16 rounded-full bg-sky-500 group-hover:bg-sky-400 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                  <Play className="w-7 h-7 fill-white ml-0.5" />
                </span>
                <span className="px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-700 text-xs sm:text-sm font-semibold text-white">
                  Watch Detailed E-Commerce & Crypto Video (Text + Voice)
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Scrubber & Chapters */}
        <div className="px-5 py-4 border-t theme-border theme-subtle space-y-3">
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-slate-300 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all duration-150"
                style={{ width: `${overallProgress}%` }}
              />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 pt-1">
              {VIDEO_SCENES.map((sc) => {
                const active = sc.id === sceneIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScene(sc.id)}
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-mono border text-center truncate ${
                      active
                        ? 'theme-badge-accent font-semibold'
                        : 'glass-card theme-text-muted hover:theme-text'
                    }`}
                  >
                    {sc.tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartOrTogglePlay}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg theme-btn-primary text-xs font-semibold"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Pause Video' : 'Play Video'}
              </button>

              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                  voiceEnabled ? 'theme-badge-accent' : 'glass-card theme-text-muted'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {voiceEnabled ? 'Voice On' : 'Voice Muted'}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart video"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg glass-card text-xs font-mono theme-text-sec hover:theme-text"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
                className="px-2.5 py-1.5 rounded-lg glass-card text-xs font-mono theme-text-sec hover:theme-text"
              >
                Speed: {speed}x
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="p-2 rounded-lg glass-card theme-text-sec hover:theme-text"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
