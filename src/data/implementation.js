export const PROJECT_STACK = [
  {
    category: 'Backend',
    items: [
      {
        name: 'Python',
        role: 'Primary backend & security logic language',
        detail: 'Powers Flask routing, order services, and cryptographic verification.',
      },
      {
        name: 'Flask',
        role: 'Lightweight web framework',
        detail: 'Handles HTTP/HTTPS routing, template rendering, and service dispatch.',
      },
      {
        name: 'Flask-Login',
        role: 'Authenticated session management',
        detail: 'Manages user login state with HttpOnly, Secure, and SameSite cookies.',
      },
      {
        name: 'SQLAlchemy',
        role: 'ORM & parameterized SQL toolkit',
        detail: 'Prevents SQL injection via parameterized queries and relational models.',
      },
    ],
  },
  {
    category: 'Frontend (Original App)',
    items: [
      {
        name: 'HTML5',
        role: 'Semantic structure & forms',
        detail: 'Server-rendered Jinja2 templates for registration, catalogue, cart, checkout, and admin views.',
      },
      {
        name: 'CSS3',
        role: 'Visual styling & spacing',
        detail: 'Custom theme styling across customer storefront and Admin Crypto Lab.',
      },
      {
        name: 'JavaScript',
        role: 'Browser-side interactions',
        detail: 'Dynamic cart updates, Crypto Lab demo triggers, and form validation.',
      },
      {
        name: 'Bootstrap 5',
        role: 'Responsive UI components',
        detail: 'Grid layout, navigation, tables, and alerts for the Flask prototype UI.',
      },
    ],
  },
  {
    category: 'Database',
    items: [
      {
        name: 'SQLite',
        role: 'Embedded relational database',
        detail: 'Stores Users, Products, Orders, Transactions, ConsumedNonce, and SecurityLog (with busy timeout configured).',
      },
    ],
  },
  {
    category: 'Cryptography',
    items: [
      {
        name: 'Python Cryptography Library',
        role: 'PyCA cryptographic primitives',
        detail: 'Implements AESGCM, RSA-OAEP, RSA-PSS, PBKDF2HMAC, HMAC-SHA256, and PEM key serialization.',
      },
    ],
  },
  {
    category: 'Security Layers',
    items: [
      { name: 'AES-256-GCM', role: 'Transaction payload AEAD', detail: '256-bit key, 96-bit nonce, 128-bit tag.' },
      { name: 'RSA-OAEP', role: 'Asymmetric key wrapping', detail: 'RSA-3072 with SHA-256 + MGF1-SHA256.' },
      { name: 'RSA-PSS', role: 'Digital signatures', detail: 'RSA-3072 package signing & verification.' },
      { name: 'PBKDF2', role: 'Password derivation', detail: 'HMAC-SHA256, 128-bit salt, 260,000 iterations.' },
      { name: 'HMAC-SHA256', role: 'Stored record & log integrity', detail: 'Keyed verification via hmac_secret.key.' },
      { name: 'TLS 1.3', role: 'Transport security', detail: 'HTTPS endpoint (dev :5443) + certificate validation.' },
    ],
  },
  {
    category: 'Testing & Analysis',
    items: [
      {
        name: 'Pytest',
        role: 'Automated unit & integration testing',
        detail: 'Runs test_app.py, test_crypto.py, and test_audit.py (84 reported passing tests).',
      },
      {
        name: 'Wireshark',
        role: 'Network packet inspection',
        detail: 'Inspects TLS 1.3 handshakes and confirms encrypted application records using tls filter.',
      },
      {
        name: 'OWASP ZAP (Optional)',
        role: 'Web security scanner reference',
        detail: 'Optional assessment tool mentioned in project docs; no completed ZAP scan is claimed.',
      },
    ],
  },
];

export const REPORTED_MODULES = [
  { path: 'app.py & config.py', responsibility: 'Flask application entry point, HTTPS setup, and security configuration.' },
  { path: 'models/', responsibility: 'SQLAlchemy models: User, Product, Order / OrderItem, Transaction, ConsumedNonce, SecurityLog.' },
  { path: 'routes/', responsibility: 'HTTP handlers for auth, products, cart, orders, and admin (/admin/crypto-demo).' },
  { path: 'services/order_service.py', responsibility: 'Trusted server-side price recalculation, stock checks, and order persistence.' },
  { path: 'services/crypto/', responsibility: 'aes_encryption.py, rsa_encryption.py, rsa_key_management.py, digital_signature.py, integrity.py, transaction_security.py.' },
  { path: 'tests/', responsibility: 'test_app.py (35), test_crypto.py (22), and test_audit.py (27).' },
  { path: 'instance/', responsibility: 'Protected local SQLite database, RSA keys, HMAC secret, and dev certificates (kept outside static/).' },
];

export const PORTFOLIO_STACK_NOTE = {
  title: 'Portfolio Showcase vs. Original Application Stack',
  description:
    'This interactive showcase website is built with React 18, Vite, Tailwind CSS, Framer Motion, Recharts, and Three.js. The actual Secure E-Commerce Transaction System being showcased is implemented in Python, Flask, Flask-Login, SQLAlchemy, SQLite, HTML5, CSS3, JavaScript, and Bootstrap 5.',
};
