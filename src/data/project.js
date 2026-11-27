export const PROJECT_INFO = {
  title: 'Secure E-Commerce Transaction System Using Hybrid Cryptography and TLS',
  shortTitle: 'Secure E-Commerce Transaction System',
  subtitle: 'Engineering Trust Through Hybrid Cryptography and Secure Network Communication.',
  heroDescription:
    'A layered security architecture combining AES-256-GCM, RSA-OAEP, RSA-PSS and TLS 1.3 to protect e-commerce transactions against common security threats.',
  course: 'Cryptography and Network Security (CNS)',
  courseCode: 'CNS',
  academicYear: '2026–2027',
  department: 'Department of Computer Science and Engineering',
  institution: 'KLE Technological University, Hubballi',
  disclaimer:
    'Academic e-commerce prototype designed for Cryptography and Network Security coursework. It is not a production payment gateway and does not process real card payments.',
  docs: [
    {
      label: 'Course Review Presentation (PPTX)',
      filename: 'Secure_ECommerce_CNS_Review1_v7.pptx',
      href: '/docs/Secure_ECommerce_CNS_Review1_v7.pptx',
      type: 'PPTX',
      description: '20-slide Review 1 deck covering abstract, architecture, hybrid crypto, testing, and references.',
    },
  ],
  github: {
    label: 'GitHub Repository',
    repoName: 'Prasad-Huddar/Cryptographic-Network-Security',
    url: 'https://github.com/Prasad-Huddar/Cryptographic-Network-Security',
    cloneUrl: 'https://github.com/Prasad-Huddar/Cryptographic-Network-Security.git',
  },
};

export const PROJECT_STATS = [
  {
    id: 'tests',
    value: 84,
    suffix: '',
    label: 'Reported Automated Tests',
    detail: '35 Phase 1 + 22 Phase 2 + 27 Audit',
  },
  {
    id: 'cases',
    value: 10,
    suffix: '',
    label: 'Official CNS Test Cases',
    detail: 'T01 through T10 verified',
  },
  {
    id: 'attacks',
    value: 15,
    suffix: '',
    label: 'Reported Attack Simulations',
    detail: 'Controlled local security scenarios',
  },
  {
    id: 'mechanisms',
    value: 8,
    suffix: '+',
    label: 'Security Mechanisms',
    detail: 'Layered crypto, TLS 1.3 & RBAC',
  },
];

export const OVERVIEW_SECTIONS = {
  introduction: {
    summary:
      'E-commerce runs on trust. Every checkout moves user identity, product IDs, quantities, order amounts, and transaction metadata between a browser and a server. Without multi-layered protection, attackers on open networks can eavesdrop on traffic, tamper with order amounts, or replay previously valid requests.',
    prototypeNote:
      'Built as a Flask and SQLite academic e-commerce prototype, the application integrates standard shopping workflows with hybrid cryptography, TLS 1.3 transport security, role-based access control, and cryptographic audit trails. It does not connect to external payment processors or handle real payment card data.',
  },
  problemStatement:
    'To design and develop a secure e-commerce transaction system that protects credentials, order details, and payment-related metadata from login to storage against eavesdropping, tampering, replay attacks, unauthorized access, and stored-record modification using layered cryptography and network security.',
  objectives: [
    {
      title: 'Secure Client-Server Architecture',
      description:
        'Use HTTPS/TLS 1.3 transport protection and Role-Based Access Control (RBAC) for guest, customer, and administrator roles.',
    },
    {
      title: 'Hybrid Cryptographic Protection',
      description:
        'Combine AES-256-GCM payload encryption, RSA-OAEP-3072 key wrapping, and RSA-PSS-3072 signatures with PBKDF2 password hashing and HMAC-SHA256 record integrity.',
    },
    {
      title: 'Security Validation & Testing',
      description:
        'Validate resilience against tampering, replay, unauthorized access, and untrusted certificates through ten official CNS test cases and fifteen attack simulations.',
    },
    {
      title: 'Demonstrable Security Properties',
      description:
        'Demonstrate confidentiality, integrity, authentication, authorization, and replay protection, with non-repudiation supported by digital signatures when key ownership is established.',
    },
  ],
  proposedSolution: [
    'Every checkout order is structured as a protected transaction package transmitted over HTTPS (TLS 1.3), while the server recalculates order totals exclusively from trusted database prices.',
    'AES-256-GCM encrypts the transaction payload with a fresh 256-bit key and 96-bit nonce per transaction, producing ciphertext and a 128-bit authentication tag.',
    'RSA-OAEP (RSA-3072, SHA-256, MGF1) wraps the fresh AES key using the server public key so only the server private key can unwrap it.',
    'An RSA-PSS signature over the transaction package provides authenticity and integrity verification.',
    'UUIDv4 transaction IDs, ±300-second timestamps, and an atomic ConsumedNonce database table reject stale or replayed requests—even under concurrent submissions.',
    'Security events and selected stored transaction records are protected with HMAC-SHA256 and surfaced for administrative monitoring.',
  ],
  securityRequirements: [
    {
      property: 'Confidentiality',
      threat: 'Eavesdropping',
      mechanism: 'AES-256-GCM + TLS 1.3',
      expected: 'Sensitive payload and channel traffic remain unreadable to passive observers.',
    },
    {
      property: 'Integrity',
      threat: 'Data Tampering',
      mechanism: 'AES-GCM Tag + HMAC-SHA256',
      expected: 'Modified ciphertext, tags, or stored logs are detected and rejected.',
    },
    {
      property: 'Authentication',
      threat: 'Impersonation',
      mechanism: 'PBKDF2-HMAC-SHA256 + Flask-Login',
      expected: 'Only authenticated users reach protected routes; plaintext passwords are never stored.',
    },
    {
      property: 'Authorization',
      threat: 'Unauthorized Operations',
      mechanism: 'Role-Based Access Control (RBAC)',
      expected: 'Guest, customer, and admin privileges enforced; violations return HTTP 403.',
    },
    {
      property: 'Non-Repudiation Support',
      threat: 'False Attribution',
      mechanism: 'RSA-PSS Digital Signature',
      expected: 'Package signatures verify with the registered public key when key control is established.',
    },
    {
      property: 'Key Management',
      threat: 'Key Exposure',
      mechanism: 'Fresh AES Key + RSA-OAEP-3072',
      expected: 'Symmetric AES keys are never transmitted in plaintext; server keys stay in instance/keys.',
    },
    {
      property: 'Secure Transport',
      threat: 'MITM Interception',
      mechanism: 'TLS 1.3 + Server Certificate',
      expected: 'Client validates certificate trust and rejects untrusted/rogue certificates.',
    },
    {
      property: 'Replay Protection',
      threat: 'Request Resubmission',
      mechanism: '128-bit Nonce + ±300s Window + UUIDv4',
      expected: 'Duplicate or expired transaction submissions are rejected atomically.',
    },
  ],
  keyFeatures: [
    {
      title: 'User Registration & Login',
      description: 'Account creation and session authentication backed by salted PBKDF2-HMAC-SHA256 password derivation.',
    },
    {
      title: 'Product Browsing & Stock Checks',
      description: 'Public and customer product catalogue backed by SQLite and SQLAlchemy ORM.',
    },
    {
      title: 'Database-Backed Shopping Cart',
      description: 'Add, update, and remove cart items with server-side product existence and stock validation.',
    },
    {
      title: 'Secure Checkout & Trusted Pricing',
      description: 'Protected transaction packaging with server-side price recalculation from database records.',
    },
    {
      title: 'Order Tracking & Ownership Checks',
      description: 'Customers view only their own orders (preventing IDOR), while admins manage fulfilment.',
    },
    {
      title: 'Customer & Administrator RBAC',
      description: 'Strict separation between Guest, Customer, and Admin routes with logged HTTP 403 denials.',
    },
    {
      title: 'Encrypted Transaction Records',
      description: 'Stores transaction metadata, cryptographic package fields, and verification state.',
    },
    {
      title: 'Security Event Logging (HMAC)',
      description: 'Records login failures, tampering rejections, replay blocks, and unauthorized admin attempts with HMAC integrity.',
    },
    {
      title: 'Admin Cryptography Lab',
      description: 'Interactive admin-only lab (/admin/crypto-demo) demonstrating AES-GCM, RSA-OAEP, RSA-PSS, HMAC, tampering, and replay checks.',
    },
  ],
};

export const RBAC_MATRIX = [
  { operation: 'Browse Public Product Catalogue', guest: 'Yes', customer: 'Yes', admin: 'Yes' },
  { operation: 'Manage Cart & Checkout', guest: 'No', customer: 'Yes', admin: 'Optional' },
  { operation: 'View Own Orders', guest: 'No', customer: 'Yes', admin: 'Yes' },
  { operation: 'Manage Products & Inventory', guest: 'No', customer: 'No', admin: 'Yes' },
  { operation: 'View Security Logs & Integrity', guest: 'No', customer: 'No', admin: 'Yes' },
  { operation: 'Manage Users & Roles', guest: 'No', customer: 'No', admin: 'Yes' },
  { operation: 'Access Admin Crypto Lab (/admin/crypto-demo)', guest: 'No', customer: 'No', admin: 'Yes' },
];

export const REFERENCES = [
  {
    id: '[1]',
    citation: 'W. Stallings, Cryptography and Network Security: Principles and Practice, 8th ed., Pearson, 2020.',
    url: 'https://www.pearson.com/store/en-ca/p/cryptography-and-network-security-principles-and-practice/P200000003477/9780135764213',
  },
  {
    id: '[2]',
    citation: 'NIST SP 800-38D, Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM).',
    url: 'https://csrc.nist.gov/pubs/sp/800/38/d/final',
  },
  {
    id: '[3]',
    citation: 'NIST FIPS 197, Advanced Encryption Standard (AES).',
    url: 'https://csrc.nist.gov/pubs/fips/197/final',
  },
  {
    id: '[4]',
    citation: 'IETF RFC 8446, The Transport Layer Security (TLS) Protocol Version 1.3.',
    url: 'https://datatracker.ietf.org/doc/html/rfc8446',
  },
  {
    id: '[5]',
    citation: 'IETF RFC 8017, PKCS #1: RSA Cryptography Specifications Version 2.2 (OAEP, PSS).',
    url: 'https://datatracker.ietf.org/doc/html/rfc8017',
  },
  {
    id: '[6]',
    citation: 'NIST SP 800-132, Recommendation for Password-Based Key Derivation.',
    url: 'https://csrc.nist.gov/pubs/sp/800/132/final',
  },
  {
    id: '[7]',
    citation: 'IETF RFC 2104, HMAC: Keyed-Hashing for Message Authentication.',
    url: 'https://datatracker.ietf.org/doc/html/rfc2104',
  },
  {
    id: '[8]',
    citation: 'OWASP Application Security Verification Standard (ASVS).',
    url: 'https://owasp.org/www-project-application-security-verification-standard/',
  },
  {
    id: '[9]',
    citation: 'Python Cryptographic Authority, cryptography library documentation.',
    url: 'https://cryptography.io',
  },
  {
    id: '[10]',
    citation: 'Pallets Projects, Flask documentation.',
    url: 'https://flask.palletsprojects.com',
  },
];
