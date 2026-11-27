import { useState } from 'react';
import { Terminal, Play, RotateCcw } from 'lucide-react';

const PRESET_COMMANDS = {
  help: [
    'Available simulated educational commands:',
    '  verify-tls      Inspect simulated TLS 1.3 handshake & cert trust check',
    '  check-replay    Simulate consume_nonce_atomically() duplicate rejection',
    '  tamper-test     Simulate 1-byte ciphertext modification vs AES-GCM tag',
    '  rbac-probe      Simulate Customer hitting /admin/crypto-demo (HTTP 403)',
    '  audit-summary   Display reported 84-test audit breakdown',
    '  clear           Reset terminal buffer',
  ],
  'verify-tls': [
    '$ openssl s_client -connect 127.0.0.1:5443 -tls1_3  [SIMULATED TRACE]',
    '-> Protocol  : TLSv1.3',
    '-> Endpoint  : https://127.0.0.1:5443 (local dev certificate)',
    '-> Handshake : Server certificate validated against client trust store',
    '-> Wireshark : Display filter "tls" shows encrypted Application Data records only',
    '[OK] T07 PASS — Secure TLS 1.3 channel established.',
  ],
  'check-replay': [
    '$ python -m admin_crypto_lab --demo replay  [SIMULATED TRACE]',
    '-> txn_id : 7c9e6679-7425-40de-944b-e07fc1f90ae7 (UUIDv4)',
    '-> window : +2s (within ±300s tolerance)',
    '-> Attempt #1: consume_nonce_atomically() -> INSERT ConsumedNonce [ACCEPTED]',
    '-> Attempt #2: consume_nonce_atomically() -> UNIQUE constraint hit [REJECTED]',
    '[BLOCKED] T05 PASS — Replay attack prevented & written to SecurityLog.',
  ],
  'tamper-test': [
    '$ python -m admin_crypto_lab --demo tamper  [SIMULATED TRACE]',
    '-> Cipher : AES-256-GCM (256-bit key, 96-bit nonce, 128-bit tag)',
    '-> Action : Flipping 1 byte in transmitted ciphertext...',
    '-> Verify : RSA-PSS / GCM authentication tag verification invoked',
    '[REJECTED] T04 PASS — InvalidTag raised; tampered transaction aborted.',
  ],
  'rbac-probe': [
    '$ curl -i https://127.0.0.1:5443/admin/crypto-demo -b customer_session  [SIMULATED TRACE]',
    '-> Session : authenticated (role=customer)',
    '-> Policy  : Route requires role=admin (RBAC least privilege)',
    '-> Response: HTTP/1.1 403 Forbidden',
    '[LOGGED] T06 PASS — Unauthorized admin access denied & recorded with HMAC.',
  ],
  'audit-summary': [
    '$ cat audit_test_results.txt  [REPORTED AUDIT SUMMARY]',
    '-> tests/test_app.py    : 35 passed, 0 failed (Phase 1: E-commerce & RBAC)',
    '-> tests/test_crypto.py : 22 passed, 0 failed (Phase 2: Cryptography & TLS)',
    '-> tests/test_audit.py  : 27 passed, 0 failed (Independent Audit)',
    '-> Total Reported       : 84 passed, 0 failed | Official Cases: T01–T10',
    'Note: Reported audit documentation only; passing tests do not prove absence of all bugs.',
  ],
};

export default function CyberTerminal() {
  const [history, setHistory] = useState([
    'CNS Security Telemetry Console (Educational Simulation)',
    'Type "help" or click a quick command below to inspect simulated security events.',
    '',
  ]);
  const [input, setInput] = useState('');

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setHistory(['Terminal cleared. Type "help" for available simulated commands.', '']);
      return;
    }
    const output = PRESET_COMMANDS[cmd] || [
      `$ ${cmd}`,
      `Unknown command "${cmd}". Type "help" for supported educational traces.`,
    ];
    setHistory((prev) => [...prev, ...output, '']);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <div className="rounded-2xl border theme-border overflow-hidden shadow-lg bg-[#03060E]">
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 text-xs font-mono text-slate-300 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            cns-security-console (simulated)
          </span>
        </div>

        <button
          type="button"
          onClick={() => runCommand('clear')}
          className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div className="px-4 py-2.5 bg-[#060B18] border-b border-slate-800/80 flex flex-wrap gap-2">
        {['verify-tls', 'check-replay', 'tamper-test', 'rbac-probe', 'audit-summary'].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-cyan-500/15 border border-slate-700 hover:border-cyan-500/40 text-[11px] font-mono text-cyan-300 transition-colors"
          >
            <Play className="w-2.5 h-2.5" />
            {cmd}
          </button>
        ))}
      </div>

      <div className="p-4 h-64 overflow-y-auto bg-[#03060E] font-mono text-xs space-y-1 text-slate-300">
        {history.map((line, i) => {
          const isPass = line.includes('[OK]') || line.includes('[BLOCKED]') || line.includes('[REJECTED]') || line.includes('[LOGGED]');
          const isCmd = line.startsWith('$');
          return (
            <div
              key={`${i}-${line.slice(0, 12)}`}
              className={
                isPass
                  ? 'text-emerald-300 font-semibold'
                  : isCmd
                  ? 'text-cyan-300'
                  : 'text-slate-400'
              }
            >
              {line || '\u00A0'}
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-2.5 bg-[#050914] border-t border-slate-800 flex items-center gap-2">
        <span className="text-xs font-mono text-cyan-400">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type command (e.g. help, verify-tls, check-replay)..."
          aria-label="Simulated cybersecurity terminal command"
          className="flex-1 bg-transparent text-xs font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-[11px] font-mono text-cyan-300"
        >
          Run
        </button>
      </form>
    </div>
  );
}
