export const TEST_SUMMARY = {
  total: 84,
  passed: 84,
  failed: 0,
  officialCases: 10,
  attackSimulations: 15,
  sourceFile: 'audit_test_results.txt',
  disclaimer:
    'Results are based on the project’s reported testing and audit documentation. Passing tests do not establish that the application is completely vulnerability-free.',
};

export const PHASE_BREAKDOWN = [
  {
    phase: 'Phase 1 – E-commerce & RBAC',
    shortName: 'Phase 1 (RBAC)',
    file: 'tests/test_app.py',
    passed: 35,
    failed: 0,
    color: '#3B82F6',
    scope: 'Authentication, registration, product catalogue, cart, checkout, orders, and Guest/Customer/Admin RBAC.',
  },
  {
    phase: 'Phase 2 – Cryptography & TLS',
    shortName: 'Phase 2 (Crypto)',
    file: 'tests/test_crypto.py',
    passed: 22,
    failed: 0,
    color: '#06B6D4',
    scope: 'AES-256-GCM, RSA-OAEP, RSA-PSS, PBKDF2, HMAC-SHA256, replay protection, and TLS 1.3 checks.',
  },
  {
    phase: 'Independent Audit',
    shortName: 'Audit Suite',
    file: 'tests/test_audit.py',
    passed: 27,
    failed: 0,
    color: '#8B5CF6',
    scope: 'Ten official CNS test cases, attack simulations, Admin Crypto Lab checks, open-redirect & input validation fixes.',
  },
];

export const OFFICIAL_TEST_CASES = [
  {
    id: 'T01',
    name: 'Valid Login',
    expected: 'User authenticated via PBKDF2 verification',
    evidence: 'Login response & authenticated session UI',
    status: 'Reported Passed',
  },
  {
    id: 'T02',
    name: 'Invalid Password',
    expected: 'Login rejected; failure recorded',
    evidence: 'Error response + SecurityLog entry',
    status: 'Reported Passed',
  },
  {
    id: 'T03',
    name: 'AES Encryption / Decryption',
    expected: 'Original transaction payload recovered exactly',
    evidence: 'Before / after payload comparison',
    status: 'Reported Passed',
  },
  {
    id: 'T04',
    name: 'Transaction Tampering',
    expected: 'AES-GCM authentication / integrity verification fails',
    evidence: 'Modified ciphertext/tag transaction rejected',
    status: 'Reported Passed',
  },
  {
    id: 'T05',
    name: 'Replay Old Transaction',
    expected: 'Consumed nonce / stale timestamp rejected',
    evidence: 'Rejected duplicate request',
    status: 'Reported Passed',
  },
  {
    id: 'T06',
    name: 'Unauthorized Admin Access',
    expected: 'Customer blocked from admin routes (HTTP 403)',
    evidence: 'HTTP 403 Forbidden + SecurityLog entry',
    status: 'Reported Passed',
  },
  {
    id: 'T07',
    name: 'TLS Connection',
    expected: 'Secure TLS 1.3 connection established over HTTPS',
    evidence: 'Browser HTTPS & Wireshark tls capture',
    status: 'Reported Passed',
  },
  {
    id: 'T08',
    name: 'Invalid Certificate',
    expected: 'TLS client rejects untrusted / rogue certificate',
    evidence: 'TLS certificate validation failure',
    status: 'Reported Passed',
  },
  {
    id: 'T09',
    name: 'Digital Signature Verification',
    expected: 'Valid RSA-PSS signature accepted; altered signature rejected',
    evidence: 'Signature test output',
    status: 'Reported Passed',
  },
  {
    id: 'T10',
    name: 'Concurrent Transactions',
    expected: 'Multiple simultaneous requests processed without replay race',
    evidence: 'Atomic nonce handling test log (10 concurrent users reported)',
    status: 'Reported Passed',
  },
];

export const AUDIT_FIXES = [
  'Unvalidated open redirects fixed with strict redirect target validation.',
  'Non-numeric form input TypeErrors prevented through input validation.',
  'Admin Crypto Lab replay demo updated to invoke consume_nonce_atomically() twice against SQLite with individual action buttons.',
  'SQLite busy timeout configured to prevent locking errors under concurrent transaction tests.',
];
