export const ATTACK_DEFENCES = [
  {
    id: 'eavesdropping',
    attack: 'Eavesdropping',
    defence: 'TLS 1.3 + AES-256-GCM',
    category: 'Network / Channel',
    severity: 'High',
    explanation:
      'Passive network interception where an attacker sniffs traffic between browser and server to read credentials, cart details, or transaction amounts.',
    howItWorks:
      'On an unencrypted HTTP channel, tools like packet sniffers inspect plaintext headers, form submissions, and JSON payloads.',
    mechanismUsed:
      'TLS 1.3 (HTTPS) encrypts the entire transport channel, while AES-256-GCM encrypts the application-level transaction payload with a fresh 256-bit key.',
    expectedOutcome:
      'Wireshark captures display only TLS handshake metadata and opaque encrypted application records; sensitive data remains unreadable.',
  },
  {
    id: 'data-tampering',
    attack: 'Data Tampering',
    defence: 'AES-GCM Authentication & RSA-PSS Verification',
    category: 'Cryptography',
    severity: 'Critical',
    explanation:
      'Active modification of encrypted payload bytes, authentication tags, or transaction fields while the request is in transit.',
    howItWorks:
      'An attacker intercepts a transaction package and flips bits in the ciphertext, modifies the 128-bit GCM tag, or alters package fields.',
    mechanismUsed:
      'RSA-PSS verifies package signature integrity first, followed by AES-256-GCM 128-bit authentication tag verification during decryption.',
    expectedOutcome:
      'Signature or GCM tag verification fails immediately; the transaction is rejected and logged as a tampering event.',
  },
  {
    id: 'replay-attack',
    attack: 'Replay Attack',
    defence: 'Nonce, Timestamp & Transaction ID',
    category: 'Freshness / Concurrency',
    severity: 'Critical',
    explanation:
      'Resubmitting a previously captured valid transaction package to trick the server into processing a duplicate order.',
    howItWorks:
      'Even without decrypting ciphertext, an attacker replays an identical signed/encrypted request—either later or concurrently in parallel.',
    mechanismUsed:
      'UUIDv4 transaction ID validation, ±300-second timestamp window, and atomic insertion of the 128-bit nonce into SQLite’s ConsumedNonce table via consume_nonce_atomically().',
    expectedOutcome:
      'Duplicate or expired requests (including concurrent replay races) are rejected and recorded in SecurityLog.',
  },
  {
    id: 'unauthorized-access',
    attack: 'Unauthorized Access',
    defence: 'Role-Based Access Control (RBAC)',
    category: 'Authorization',
    severity: 'High',
    explanation:
      'A guest or authenticated customer attempting to invoke privileged administrator routes such as product management, security logs, or the Admin Crypto Lab.',
    howItWorks:
      'A logged-in customer manually navigates to /admin/ or /admin/crypto-demo hoping the backend checks only login state rather than role.',
    mechanismUsed:
      'Server-side RBAC decorators enforce Guest, Customer, and Admin role boundaries on every protected endpoint.',
    expectedOutcome:
      'Server refuses execution with HTTP 403 Forbidden and logs the unauthorized access attempt.',
  },
  {
    id: 'password-compromise',
    attack: 'Password Compromise',
    defence: 'PBKDF2-HMAC-SHA256',
    category: 'Authentication',
    severity: 'Critical',
    explanation:
      'Exposure of stored user credential records from the database, enabling offline cracking or rainbow-table lookups.',
    howItWorks:
      'If passwords were stored in plaintext or fast unsalted hashes, leaked rows would quickly reveal user passwords across accounts.',
    mechanismUsed:
      'PBKDF2-HMAC-SHA256 with a unique 128-bit random salt per user and 260,000 iterations; plaintext passwords are never persisted.',
    expectedOutcome:
      'Identical passwords produce completely distinct derived values, and brute-force guessing incurs high computational cost.',
  },
  {
    id: 'stored-record-modification',
    attack: 'Stored Record Modification',
    defence: 'HMAC-SHA256',
    category: 'Database Integrity',
    severity: 'High',
    explanation:
      'Post-storage tampering where an unauthorized party alters a persisted transaction record or attempts to erase/edit entries in SecurityLog.',
    howItWorks:
      'Someone with direct file/SQL access edits stored fields without knowing the server’s secret integrity key.',
    mechanismUsed:
      'Keyed HMAC-SHA256 computed with server-side instance/keys/hmac_secret.key at storage time and recomputed during verification.',
    expectedOutcome:
      'HMAC comparison detects any mismatch between the stored record and its authentication code.',
  },
  {
    id: 'price-manipulation',
    attack: 'Price Manipulation',
    defence: 'Server-Side Price Recalculation',
    category: 'Business Logic',
    severity: 'Critical',
    explanation:
      'Modifying product prices or order totals on the client side before checkout submission to pay a lower amount.',
    howItWorks:
      'A user edits form fields, DOM values, or intercepted POST parameters to submit an artificially reduced price.',
    mechanismUsed:
      'The backend order service ignores client-submitted prices and recalculates line items and totals strictly from trusted SQLite product prices.',
    expectedOutcome:
      'Manipulated client totals have no effect; order amounts reflect authoritative database pricing.',
  },
  {
    id: 'idor',
    attack: 'IDOR (Insecure Direct Object Reference)',
    defence: 'Ownership Verification',
    category: 'Authorization',
    severity: 'High',
    explanation:
      'Changing an order ID or resource identifier in a URL/request to view another customer’s private order details.',
    howItWorks:
      'Customer A requests /orders/<order_id_belonging_to_Customer_B> expecting the server to check only whether the order exists.',
    mechanismUsed:
      'Backend queries verify both resource existence and ownership against current_user.id (unless Admin).',
    expectedOutcome:
      'Cross-customer order access is blocked and denied.',
  },
  {
    id: 'sql-injection',
    attack: 'SQL Injection',
    defence: 'Parameterized SQLAlchemy Queries',
    category: 'Input / Database',
    severity: 'Critical',
    explanation:
      'Injecting SQL syntax into login, search, or checkout inputs to bypass authentication or read/alter database tables.',
    howItWorks:
      'Payloads such as "\' OR 1=1 --" are supplied where string-concatenated SQL would treat data as executable query syntax.',
    mechanismUsed:
      'SQLAlchemy ORM and parameterized bound queries separate SQL structure from user-supplied parameters, paired with strict input validation.',
    expectedOutcome:
      'Injected payloads are treated as literal data values or rejected without altering query execution.',
  },
  {
    id: 'xss',
    attack: 'Cross-Site Scripting (XSS)',
    defence: 'Output Escaping & Safe Rendering',
    category: 'Client / Web',
    severity: 'High',
    explanation:
      'Injecting malicious JavaScript into stored or reflected fields so it executes inside another user’s or admin’s browser session.',
    howItWorks:
      'An attacker submits <script> payloads in registration fields, product fields, or query parameters.',
    mechanismUsed:
      'Jinja2/HTML output escaping, safe DOM rendering, and input validation prevent untrusted strings from being interpreted as executable script.',
    expectedOutcome:
      'Markup characters are escaped and rendered harmlessly as text rather than executing.',
  },
  {
    id: 'csrf',
    attack: 'Cross-Site Request Forgery (CSRF)',
    defence: 'CSRF Token Validation',
    category: 'Session / Web',
    severity: 'High',
    explanation:
      'Tricking an authenticated user’s browser into submitting an unintended state-changing request (e.g., checkout or admin action) from a third-party site.',
    howItWorks:
      'A malicious external page auto-submits a form to the application while the user’s session cookie is active.',
    mechanismUsed:
      'Server-validated CSRF tokens on state-changing POST forms alongside SameSite session cookie protections.',
    expectedOutcome:
      'Forged cross-origin requests lacking a valid CSRF token are rejected.',
  },
  {
    id: 'invalid-certificate',
    attack: 'Invalid / Rogue Certificate (MITM)',
    defence: 'TLS Certificate Validation',
    category: 'Network / PKI',
    severity: 'Critical',
    explanation:
      'A man-in-the-middle server presenting a mismatched, untrusted, or rogue TLS certificate to intercept HTTPS traffic.',
    howItWorks:
      'An attacker intercepts the connection and substitutes an untrusted certificate during the TLS handshake.',
    mechanismUsed:
      'Client-side TLS certificate chain and hostname verification against configured trust anchors.',
    expectedOutcome:
      'The TLS client rejects the untrusted certificate and aborts the connection (verified in Official Test Case T08).',
  },
];

export const ADDITIONAL_CONTROLS_NOTE =
  'In total, fifteen controlled local attack scenarios were reported as simulated across ciphertext modification, tag modification, signature modification, replay request, duplicate nonce, expired timestamp, unauthorized admin access, IDOR, price manipulation, invalid certificate, SQL injection, XSS, CSRF, session manipulation, and concurrent requests. These are controlled project security tests, not a complete professional penetration test.';
