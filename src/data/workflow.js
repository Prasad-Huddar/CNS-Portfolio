export const WORKFLOW_STEPS = [
  {
    step: 1,
    side: 'client',
    title: 'Customer Authentication',
    shortLabel: 'PBKDF2 Login',
    mechanism: 'PBKDF2-HMAC-SHA256 + Flask-Login',
    description:
      'The customer registers or logs in. Password verification runs against the salted PBKDF2-HMAC-SHA256 derived value (128-bit salt, 260,000 iterations), establishing an authenticated session.',
    securityNote: 'Plaintext passwords are never stored; session cookies use HttpOnly, Secure, and SameSite flags.',
  },
  {
    step: 2,
    side: 'client',
    title: 'Establish HTTPS / TLS 1.3 Connection',
    shortLabel: 'TLS 1.3 Handshake',
    mechanism: 'TLS 1.3 + Certificate Validation',
    description:
      'The client connects to the Flask HTTPS endpoint (dev: https://127.0.0.1:5443), negotiates TLS 1.3 session keys, and validates the server certificate chain against its trust configuration.',
    securityNote: 'Untrusted or rogue certificates are rejected before any application traffic is exchanged.',
  },
  {
    step: 3,
    side: 'client',
    title: 'Generate Transaction ID',
    shortLabel: 'UUIDv4 ID',
    mechanism: 'UUID Version 4',
    description:
      'A unique UUIDv4 transaction identifier is generated for the checkout transaction so every order attempt is uniquely addressable and trackable.',
    securityNote: 'Prevents collision and aids end-to-end transaction auditing.',
  },
  {
    step: 4,
    side: 'client',
    title: 'Generate Timestamp and Nonce',
    shortLabel: 'Timestamp + 128-bit Nonce',
    mechanism: 'Freshness Metadata',
    description:
      'A current UTC timestamp (±300s server tolerance) and a 128-bit cryptographically random replay nonce are attached to the transaction payload metadata.',
    securityNote: 'Binds the transaction to a narrow time window and a one-time-use nonce.',
  },
  {
    step: 5,
    side: 'client',
    title: 'Encrypt Transaction Payload (AES-256-GCM)',
    shortLabel: 'AES-256-GCM Encrypt',
    mechanism: '256-bit Key + 96-bit Nonce → Ciphertext + 128-bit Tag',
    description:
      'A fresh 256-bit AES key and 96-bit GCM nonce encrypt the transaction payload, producing encrypted ciphertext alongside a 128-bit GCM authentication tag.',
    securityNote: 'Fresh key per transaction guarantees a GCM nonce is never reused under the same key.',
  },
  {
    step: 6,
    side: 'client',
    title: 'Wrap AES Key (RSA-OAEP)',
    shortLabel: 'RSA-OAEP Wrap',
    mechanism: 'RSA-3072 Public Key + OAEP-SHA256',
    description:
      'The ephemeral 256-bit AES key is wrapped using the server’s RSA-3072 public key with OAEP padding (SHA-256 + MGF1-SHA256).',
    securityNote: 'The symmetric AES key is never transmitted in plaintext.',
  },
  {
    step: 7,
    side: 'client',
    title: 'Sign Transaction Package (RSA-PSS)',
    shortLabel: 'RSA-PSS Sign',
    mechanism: 'RSA-3072 + PSS-SHA256',
    description:
      'The combined protected transaction package (metadata, ciphertext, tag, wrapped AES key) is signed with the registered client signing private key using RSA-PSS.',
    securityNote: 'Authenticates the package and detects tampering prior to decryption.',
  },
  {
    step: 8,
    side: 'client',
    title: 'Transmit Package Over TLS 1.3',
    shortLabel: 'HTTPS Transmission',
    mechanism: 'Defence in Depth (TLS 1.3 Tunnel)',
    description:
      'The complete hybrid-encrypted, signed transaction package is transmitted inside the TLS 1.3 encrypted tunnel to the Flask server.',
    securityNote: 'Network observers (e.g., Wireshark) see only encrypted TLS 1.3 records.',
  },
  {
    step: 9,
    side: 'server',
    title: 'Authenticate Request',
    shortLabel: 'Session Auth',
    mechanism: 'Flask-Login + CSRF Validation',
    description:
      'The Flask server verifies that the incoming checkout request belongs to an active authenticated session and carries valid CSRF protection.',
    securityNote: 'Unauthenticated requests fail immediately with HTTP 401 / login redirect.',
  },
  {
    step: 10,
    side: 'server',
    title: 'Verify RBAC Permissions',
    shortLabel: 'RBAC Check',
    mechanism: 'Role-Based Access Control',
    description:
      'The route enforces role authorization so only permitted roles (e.g., Customer) execute checkout operations, enforcing least privilege.',
    securityNote: 'Unauthorized role attempts return HTTP 403 and are written to SecurityLog.',
  },
  {
    step: 11,
    side: 'server',
    title: 'Validate Transaction ID, Timestamp & Nonce',
    shortLabel: 'Replay Validation',
    mechanism: 'validate_transaction_id() + validate_timestamp() + consume_nonce_atomically()',
    description:
      'The server checks UUIDv4 validity, enforces the ±300-second timestamp tolerance, and atomically records the 128-bit nonce in SQLite’s ConsumedNonce table.',
    securityNote: 'Replayed, expired, or concurrent duplicate nonces are atomically rejected.',
  },
  {
    step: 12,
    side: 'server',
    title: 'Verify RSA-PSS Signature',
    shortLabel: 'Verify Signature',
    mechanism: 'verify_transaction_signature()',
    description:
      'Using the registered client public key, the server verifies the RSA-PSS signature over the received package before touching the symmetric key.',
    securityNote: 'Altered or forged signatures fail immediately and trigger a security log entry.',
  },
  {
    step: 13,
    side: 'server',
    title: 'Unwrap AES Key (RSA Private Key)',
    shortLabel: 'RSA-OAEP Unwrap',
    mechanism: 'unwrap_aes_key() via Server Private Key',
    description:
      'The server recovers the ephemeral 256-bit AES key using its protected RSA-3072 private key stored in the server instance directory.',
    securityNote: 'Server private keys never leave instance/keys and are excluded from static assets.',
  },
  {
    step: 14,
    side: 'server',
    title: 'Decrypt & Verify AES-GCM Tag',
    shortLabel: 'Decrypt + Tag Check',
    mechanism: 'decrypt_aes_gcm()',
    description:
      'AES-256-GCM decrypts the ciphertext with the unwrapped AES key and 96-bit nonce while verifying the 128-bit authentication tag.',
    securityNote: 'Even a single flipped bit in ciphertext or tag causes decryption to abort.',
  },
  {
    step: 15,
    side: 'server',
    title: 'Recalculate Amount from Trusted DB Prices',
    shortLabel: 'Trusted Price Check',
    mechanism: 'Server-Side Order Service Validation',
    description:
      'The backend queries SQLite via parameterized SQLAlchemy queries for authoritative product prices and stock, ignoring any client-supplied totals.',
    securityNote: 'Neutralizes client-side price manipulation attacks.',
  },
  {
    step: 16,
    side: 'server',
    title: 'Store Transaction & Compute HMAC Integrity',
    shortLabel: 'Persist + HMAC-SHA256',
    mechanism: 'SQLite + compute_transaction_hmac() + compute_security_log_hmac()',
    description:
      'The verified order, transaction metadata, and security event logs are persisted to SQLite alongside HMAC-SHA256 integrity tags computed with hmac_secret.key.',
    securityNote: 'Protects selected stored records and security logs against post-hoc database modification.',
  },
  {
    step: 17,
    side: 'server',
    title: 'Return Transaction Confirmation',
    shortLabel: 'Confirm & Log',
    mechanism: 'HTTPS Response',
    description:
      'After all cryptographic, freshness, and business-logic checks pass, the server updates stock/order status and returns the transaction confirmation over TLS 1.3.',
    securityNote: 'Any failure at steps 9–16 aborts the transaction and records a security audit event.',
  },
];
