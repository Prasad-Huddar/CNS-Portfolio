export const SECURITY_MECHANISMS = [
  {
    id: 'aes-256-gcm',
    name: 'AES-256-GCM',
    category: 'Symmetric Authenticated Encryption',
    badge: '256-bit Key · 96-bit Nonce · 128-bit Tag',
    whatItIs:
      'Advanced Encryption Standard (AES) operating in Galois/Counter Mode (GCM). It is an Authenticated Encryption with Associated Data (AEAD) cipher that combines CTR-mode stream encryption with GHASH polynomial authentication.',
    whyUsed:
      'Symmetric encryption is fast and suited for bulk transaction payloads without message-size limits, while GCM ensures ciphertext cannot be silently altered in transit.',
    howItWorks:
      'A fresh 256-bit (32-byte) AES key and unique 96-bit GCM nonce are generated per transaction. Encrypting the serialized payload outputs both ciphertext and a 128-bit authentication tag. Never reusing a nonce with the same key is enforced by generating a fresh key per transaction.',
    securityProperties: ['Confidentiality', 'Ciphertext Integrity', 'Payload Authenticity'],
    specs: [
      { label: 'Key Size', value: '256 bits (32 bytes), fresh per transaction' },
      { label: 'GCM Nonce', value: '96 bits (12 bytes), unique per encryption' },
      { label: 'Auth Tag', value: '128 bits (16 bytes)' },
      { label: 'Reported Module', value: 'services/crypto/aes_encryption.py' },
    ],
    diagramSteps: ['Transaction Payload', 'Fresh 256-bit Key + 96-bit Nonce', 'AES-256-GCM Encrypt', 'Ciphertext + 128-bit Tag'],
  },
  {
    id: 'rsa-oaep',
    name: 'RSA-OAEP',
    category: 'Asymmetric Key Wrapping',
    badge: 'RSA-3072 · SHA-256 · MGF1-SHA256',
    whatItIs:
      'Rivest–Shamir–Adleman asymmetric encryption using Optimal Asymmetric Encryption Padding (OAEP) with SHA-256 and MGF1-SHA256.',
    whyUsed:
      'Encrypting full transaction payloads directly with RSA is slow and bounded by modulus size. RSA-OAEP protects only the 256-bit AES session key so the symmetric key never travels in plaintext.',
    howItWorks:
      'The server exposes its RSA-3072 public key while keeping the RSA private key strictly inside the server instance directory. The client wraps the fresh AES-256 key with RSA-OAEP(public_key), and only the server unwraps it with its private key.',
    securityProperties: ['Key Confidentiality', 'Asymmetric Key Transport', 'Chosen-Ciphertext Resistance (OAEP)'],
    specs: [
      { label: 'Modulus Size', value: 'RSA-3072' },
      { label: 'Padding / Hash', value: 'OAEP · SHA-256 · MGF1-SHA256' },
      { label: 'Purpose', value: 'Wrap & unwrap ephemeral AES-256 keys' },
      { label: 'Reported Modules', value: 'services/crypto/rsa_encryption.py & rsa_key_management.py' },
    ],
    diagramSteps: ['Fresh 256-bit AES Key', 'Server RSA-3072 Public Key', 'RSA-OAEP Wrapping', 'Server Private Key Unwrap'],
  },
  {
    id: 'rsa-pss',
    name: 'RSA-PSS',
    category: 'Digital Signature Scheme',
    badge: 'RSA-3072 · PSS · SHA-256 · MGF1-SHA256',
    whatItIs:
      'RSA Probabilistic Signature Scheme (PSS), a randomized padding standard for creating and verifying digital signatures.',
    whyUsed:
      'Authenticated encryption (AES-GCM) verifies data under a shared symmetric key, whereas RSA-PSS cryptographically binds the transaction package to a registered asymmetric signing keypair.',
    howItWorks:
      'The transaction package components are signed using the registered client signing private key (sign_transaction_package()). Before decryption proceeds, the server verifies the signature against the registered client public key (verify_transaction_signature()).',
    securityProperties: ['Package Authenticity', 'Package Integrity', 'Non-Repudiation Support (with key ownership)'],
    specs: [
      { label: 'Modulus Size', value: 'RSA-3072' },
      { label: 'Padding / Hash', value: 'PSS · SHA-256 · MGF1-SHA256' },
      { label: 'Direction', value: 'Private key signs · Public key verifies' },
      { label: 'Reported Module', value: 'services/crypto/digital_signature.py' },
    ],
    diagramSteps: ['Protected Package Hash', 'Client Private Signing Key', 'RSA-PSS Signature', 'Server Verifies w/ Public Key'],
  },
  {
    id: 'pbkdf2',
    name: 'PBKDF2-HMAC-SHA256',
    category: 'Password Derivation & Storage',
    badge: '128-bit Salt · 260,000 Iterations',
    whatItIs:
      'Password-Based Key Derivation Function 2 instantiated with HMAC-SHA256 as the pseudorandom function.',
    whyUsed:
      'Applications only need to verify passwords, never recover plaintext passwords. High iteration counts and per-user salts raise the cost of brute-force and rainbow-table attacks if stored hashes are exposed.',
    howItWorks:
      'At registration, a 128-bit random salt is generated per user and combined with the password across 260,000 HMAC-SHA256 iterations. During login, the server re-derives the digest using the stored salt and compares it safely.',
    securityProperties: ['Credential Confidentiality', 'Rainbow-Table Resistance', 'Computational Brute-Force Delay'],
    specs: [
      { label: 'KDF / PRF', value: 'PBKDF2 with HMAC-SHA256' },
      { label: 'Salt Length', value: '128-bit random per user (reported)' },
      { label: 'Iterations', value: '260,000 iterations' },
      { label: 'Plaintext Stored', value: 'Never stored' },
    ],
    diagramSteps: ['User Password + 128-bit Salt', '260,000 × HMAC-SHA256', 'Derived Password Digest', 'Constant-Time Login Check'],
  },
  {
    id: 'hmac-sha256',
    name: 'HMAC-SHA256',
    category: 'Keyed Record & Log Integrity',
    badge: 'Keyed Authentication · instance/keys/hmac_secret.key',
    whatItIs:
      'Hash-Based Message Authentication Code combining SHA-256 with a server-held secret key (RFC 2104). Note: HMAC is not encryption and does not hide record contents.',
    whyUsed:
      'An unkeyed SHA-256 digest can be recomputed by anyone who modifies a database row or log file. A keyed HMAC detects unauthorized database or log tampering by parties lacking the server HMAC secret.',
    howItWorks:
      'When selected transaction records and security logs are stored, compute_transaction_hmac() and compute_security_log_hmac() compute an HMAC-SHA256 using instance/keys/hmac_secret.key. Administrative checks recompute and verify the tag.',
    securityProperties: ['Stored Record Integrity', 'Security Log Tamper Detection', 'Keyed Origin Authentication'],
    specs: [
      { label: 'Algorithm', value: 'HMAC-SHA256' },
      { label: 'Scope', value: 'Selected stored transactions & security logs' },
      { label: 'Secret Location', value: 'instance/keys/hmac_secret.key (server-only)' },
      { label: 'Reported Module', value: 'services/crypto/integrity.py' },
    ],
    diagramSteps: ['Transaction / Log Record', 'Server Secret (hmac_secret.key)', 'HMAC-SHA256 Digest', 'Stored & Re-Verified on Audit'],
  },
  {
    id: 'tls-1-3',
    name: 'TLS 1.3 / HTTPS',
    category: 'Transport Layer Security',
    badge: 'RFC 8446 · Certificate Validation',
    whatItIs:
      'Transport Layer Security version 1.3 protecting HTTP traffic (HTTPS) between browser/client and the Flask application server.',
    whyUsed:
      'Application-level AES-GCM only protects the checkout transaction payload. TLS 1.3 protects the entire channel—including login credentials, session cookies, cart actions, and API responses—against passive eavesdropping and active MITM tampering.',
    howItWorks:
      'In the local prototype configuration (https://127.0.0.1:5443), the client initiates a TLS 1.3 handshake, negotiates ephemeral traffic keys, and validates the server certificate chain/hostname against its trust configuration before sending HTTP requests.',
    securityProperties: ['Channel Confidentiality', 'Channel Integrity', 'Server Authentication', 'MITM Rejection'],
    specs: [
      { label: 'Protocol', value: 'TLS 1.3 over HTTPS' },
      { label: 'Local HTTPS Dev Endpoint', value: 'https://127.0.0.1:5443 (HTTP at :5000)' },
      { label: 'Certificate Handling', value: 'Development local certificate; untrusted certs rejected' },
      { label: 'Inspection Tool', value: 'Wireshark (tls display filter)' },
    ],
    diagramSteps: ['ClientHello / Key Share', 'Server Certificate Presented', 'Certificate Validation', 'Encrypted TLS 1.3 Records'],
  },
  {
    id: 'rbac',
    name: 'Role-Based Access Control (RBAC)',
    category: 'Authorization & Least Privilege',
    badge: 'Guest · Customer · Admin · HTTP 401 / 403',
    whatItIs:
      'An authorization model that binds permissions to named roles (Guest, Customer, Admin) rather than individual accounts, enforcing least privilege on every route.',
    whyUsed:
      'Authentication only proves who a user is; RBAC enforces what they are allowed to do so customers cannot access product management, security logs, or the Admin Crypto Lab.',
    howItWorks:
      'Flask-Login manages authenticated sessions. Protected routes validate both authentication (returning HTTP 401 when missing/invalid) and role permissions (returning HTTP 403 and logging the attempt to SecurityLog when unauthorized).',
    securityProperties: ['Least Privilege Enforcement', 'Privilege Escalation Prevention', 'Audit Logging of 403 Denials'],
    specs: [
      { label: 'Roles', value: 'Guest, Customer, Admin' },
      { label: 'Unauthenticated', value: 'HTTP 401 (or login redirect)' },
      { label: 'Unauthorized', value: 'HTTP 403 + logged to SecurityLog' },
      { label: 'Ownership Rule', value: 'Customers can inspect only their own orders' },
    ],
    diagramSteps: ['Incoming Authenticated Session', 'Check Role & Ownership', 'Permit Route OR Return HTTP 403', 'Record Attempt in SecurityLog'],
  },
  {
    id: 'replay-protection',
    name: 'Nonce-Based Replay Protection',
    category: 'Freshness & Anti-Replay',
    badge: '128-bit Nonce · ±300s Window · UUIDv4',
    whatItIs:
      'A multi-factor request freshness defence combining a 128-bit random replay nonce, a ±300-second timestamp tolerance, a UUIDv4 transaction ID, and atomic database tracking.',
    whyUsed:
      'Without freshness tracking, an attacker who captures a valid signed/encrypted transaction package could resubmit it to trigger duplicate orders. Timestamps alone cannot stop immediate replays within the validity window.',
    howItWorks:
      'Each package includes a UUIDv4 transaction_id, timestamp, and 128-bit nonce. The server validates UUID format and ±300s freshness, then calls consume_nonce_atomically() against SQLite’s ConsumedNonce table with uniqueness constraints to defeat concurrent race conditions.',
    securityProperties: ['Duplicate Request Rejection', 'Stale Request Rejection', 'Concurrency Race Protection'],
    specs: [
      { label: 'Replay Nonce', value: '128-bit random value' },
      { label: 'Timestamp Tolerance', value: '±300 seconds' },
      { label: 'Transaction ID', value: 'UUID version 4' },
      { label: 'Reported Module', value: 'services/crypto/transaction_security.py' },
    ],
    diagramSteps: ['UUIDv4 + Timestamp + 128-bit Nonce', 'Check ±300s Window', 'Atomic Insert into ConsumedNonce', 'Reject Duplicates / Races'],
  },
];
