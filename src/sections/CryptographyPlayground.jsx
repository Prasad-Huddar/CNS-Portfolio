import { useState, useEffect } from 'react';
import { Lock, KeyRound, FileSignature, Hash, RefreshCw, ShieldAlert, CheckCircle2, XCircle, Info } from 'lucide-react';

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

const TABS = [
  { id: 'aes', label: 'AES-256-GCM', icon: Lock },
  { id: 'rsa-oaep', label: 'RSA-OAEP Key Wrap', icon: KeyRound },
  { id: 'rsa-pss', label: 'RSA-PSS Signature', icon: FileSignature },
  { id: 'hash', label: 'SHA-256 & HMAC', icon: Hash },
];

export default function CryptographyPlayground() {
  const [activeTab, setActiveTab] = useState('aes');
  const subtleAvailable = typeof window !== 'undefined' && Boolean(window.crypto?.subtle);

  const [aesPlaintext, setAesPlaintext] = useState(
    '{"txn_id":"a8f31c0e-92b4-4e11-9c2a","items":[{"sku":"CNS-101","qty":1}],"currency":"INR","demo":true}'
  );
  const [aesState, setAesState] = useState({
    keyHex: '',
    nonceHex: '',
    cipherHex: '',
    rawKey: null,
    rawNonce: null,
    rawCipher: null,
    verifyResult: null,
  });

  const [oaepState, setOaepState] = useState({
    aesKeyHex: '',
    wrappedHex: '',
    unwrappedHex: '',
    status: '',
    busy: false,
  });

  const [pssMessage, setPssMessage] = useState('TXN:a8f31c0e|AMOUNT:1499|NONCE:9f4b2a11c8e0');
  const [pssTamperedMsg, setPssTamperedMsg] = useState('TXN:a8f31c0e|AMOUNT:0001|NONCE:9f4b2a11c8e0');
  const [pssState, setPssState] = useState({
    signatureHex: '',
    keyPair: null,
    signedMsg: '',
    verifyValid: null,
    verifyTampered: null,
    busy: false,
  });

  const [hashInput, setHashInput] = useState('Order#4021|Status=VERIFIED|Amount=1499');
  const [hmacSecret, setHmacSecret] = useState('demo-only-sample-hmac-secret');
  const [hashDigests, setHashDigests] = useState({ sha256: '', hmac: '' });

  const runAesEncrypt = async () => {
    if (!subtleAvailable) return;
    const enc = new TextEncoder();
    const rawKeyBytes = window.crypto.getRandomValues(new Uint8Array(32));
    const nonce = window.crypto.getRandomValues(new Uint8Array(12));
    const cryptoKey = await window.crypto.subtle.importKey(
      'raw',
      rawKeyBytes,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce, tagLength: 128 },
      cryptoKey,
      enc.encode(aesPlaintext)
    );
    setAesState({
      keyHex: toHex(rawKeyBytes),
      nonceHex: toHex(nonce),
      cipherHex: toHex(cipherBuf),
      rawKey: cryptoKey,
      rawNonce: nonce,
      rawCipher: new Uint8Array(cipherBuf),
      verifyResult: null,
    });
  };

  const runAesDecrypt = async (tamper = false) => {
    if (!aesState.rawKey || !aesState.rawCipher) return;
    const payload = new Uint8Array(aesState.rawCipher);
    if (tamper && payload.length > 0) {
      payload[0] = payload[0] ^ 0xff;
    }
    try {
      const decBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: aesState.rawNonce, tagLength: 128 },
        aesState.rawKey,
        payload
      );
      const text = new TextDecoder().decode(decBuf);
      setAesState((s) => ({
        ...s,
        verifyResult: { ok: true, message: `Authentication Tag Verified. Recovered: ${text}` },
      }));
    } catch {
      setAesState((s) => ({
        ...s,
        verifyResult: {
          ok: false,
          message: 'GCM Authentication Tag Verification Failed! Tampered ciphertext rejected before acceptance.',
        },
      }));
    }
  };

  const runRsaOaepDemo = async () => {
    if (!subtleAvailable) return;
    setOaepState((s) => ({ ...s, busy: true }));
    try {
      const kp = await window.crypto.subtle.generateKey(
        {
          name: 'RSA-OAEP',
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256',
        },
        true,
        ['encrypt', 'decrypt']
      );
      const aesBytes = window.crypto.getRandomValues(new Uint8Array(32));
      const wrapped = await window.crypto.subtle.encrypt({ name: 'RSA-OAEP' }, kp.publicKey, aesBytes);
      const unwrapped = await window.crypto.subtle.decrypt({ name: 'RSA-OAEP' }, kp.privateKey, wrapped);
      const origHex = toHex(aesBytes);
      const recHex = toHex(unwrapped);
      setOaepState({
        aesKeyHex: origHex,
        wrappedHex: toHex(wrapped),
        unwrappedHex: recHex,
        status: origHex === recHex ? 'Exact 256-bit AES key recovered using private key.' : 'Mismatch',
        busy: false,
      });
    } catch {
      setOaepState((s) => ({ ...s, busy: false, status: 'Web Crypto error' }));
    }
  };

  const runRsaPssSign = async () => {
    if (!subtleAvailable) return;
    setPssState((s) => ({ ...s, busy: true }));
    try {
      const kp = await window.crypto.subtle.generateKey(
        {
          name: 'RSA-PSS',
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256',
        },
        true,
        ['sign', 'verify']
      );
      const data = new TextEncoder().encode(pssMessage);
      const sig = await window.crypto.subtle.sign({ name: 'RSA-PSS', saltLength: 32 }, kp.privateKey, data);
      setPssState({
        signatureHex: toHex(sig),
        rawSig: sig,
        keyPair: kp,
        signedMsg: pssMessage,
        verifyValid: null,
        verifyTampered: null,
        busy: false,
      });
    } catch {
      setPssState((s) => ({ ...s, busy: false }));
    }
  };

  const verifyRsaPss = async (useTampered) => {
    if (!pssState.keyPair || !pssState.rawSig) return;
    const msg = useTampered ? pssTamperedMsg : pssState.signedMsg;
    const ok = await window.crypto.subtle.verify(
      { name: 'RSA-PSS', saltLength: 32 },
      pssState.keyPair.publicKey,
      pssState.rawSig,
      new TextEncoder().encode(msg)
    );
    setPssState((s) => ({
      ...s,
      ...(useTampered ? { verifyTampered: ok } : { verifyValid: ok }),
    }));
  };

  useEffect(() => {
    if (!subtleAvailable) return;
    let cancelled = false;
    (async () => {
      const enc = new TextEncoder();
      const shaBuf = await window.crypto.subtle.digest('SHA-256', enc.encode(hashInput));
      const key = await window.crypto.subtle.importKey(
        'raw',
        enc.encode(hmacSecret || 'empty'),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const hmacBuf = await window.crypto.subtle.sign('HMAC', key, enc.encode(hashInput));
      if (!cancelled) {
        setHashDigests({ sha256: toHex(shaBuf), hmac: toHex(hmacBuf) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hashInput, hmacSecret, subtleAvailable]);

  return (
    <div id="playground" className="glass-card rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b theme-border theme-subtle flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider theme-accent">
            Interactive Cryptography Playground
          </div>
          <h3 className="text-lg font-bold font-display theme-text">
            Browser Educational Sandbox (Web Crypto API)
          </h3>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full theme-badge-warning border theme-border text-[11px] font-mono">
          <Info className="w-3.5 h-3.5 shrink-0" />
          Sample demo data only · Server private keys stay in Flask instance/keys
        </div>
      </div>

      <div className="px-6 pt-4 border-b theme-border flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const TabIcon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-t-xl border-b-2 ${
                active
                  ? 'border-sky-500 theme-accent theme-subtle'
                  : 'border-transparent theme-text-muted hover:theme-text'
              }`}
            >
              <TabIcon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-6">
        {!subtleAvailable && (
          <div className="p-4 rounded-xl theme-badge-danger border theme-border text-xs">
            Web Crypto API (`window.crypto.subtle`) requires a secure context (HTTPS or localhost). Open via localhost to run live cryptographic operations.
          </div>
        )}

        {activeTab === 'aes' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="aes-payload" className="block text-xs font-mono theme-text-muted mb-1.5">
                Sample Transaction Payload (Plaintext)
              </label>
              <textarea
                id="aes-payload"
                rows={2}
                value={aesPlaintext}
                onChange={(e) => setAesPlaintext(e.target.value)}
                className="w-full rounded-xl theme-input px-3.5 py-2.5 text-xs font-mono focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={runAesEncrypt}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl theme-badge-accent text-xs font-semibold hover:opacity-90"
              >
                <Lock className="w-3.5 h-3.5" />
                Generate 256-bit Key & Encrypt (AES-GCM)
              </button>
              {aesState.cipherHex && (
                <>
                  <button
                    type="button"
                    onClick={() => runAesDecrypt(false)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl theme-badge-success border theme-border text-xs font-semibold hover:opacity-90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Decrypt Valid Ciphertext
                  </button>
                  <button
                    type="button"
                    onClick={() => runAesDecrypt(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl theme-badge-danger border theme-border text-xs font-semibold hover:opacity-90"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Simulate 1-Byte Tampering
                  </button>
                </>
              )}
            </div>

            {aesState.cipherHex && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl theme-subtle border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase theme-text-muted">Ephemeral 256-bit AES Key (Hex)</div>
                  <div className="text-xs font-mono theme-accent break-all mt-1">{aesState.keyHex}</div>
                </div>
                <div className="rounded-xl theme-subtle border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase theme-text-muted">96-bit GCM Nonce (Hex)</div>
                  <div className="text-xs font-mono theme-accent-blue break-all mt-1">{aesState.nonceHex}</div>
                </div>
                <div className="md:col-span-2 rounded-xl theme-subtle border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase theme-text-muted">
                    Ciphertext + Appended 128-bit Authentication Tag (Hex)
                  </div>
                  <div className="text-xs font-mono theme-text-sec break-all mt-1">{aesState.cipherHex}</div>
                </div>
              </div>
            )}

            {aesState.verifyResult && (
              <div
                className={`p-3.5 rounded-xl border theme-border text-xs font-mono flex items-start gap-2.5 ${
                  aesState.verifyResult.ok ? 'theme-badge-success' : 'theme-badge-danger'
                }`}
              >
                {aesState.verifyResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span className="break-all">{aesState.verifyResult.message}</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rsa-oaep' && (
          <div className="space-y-4">
            <p className="text-xs theme-text-muted leading-relaxed">
              Demonstrates asymmetric key wrapping: a fresh 256-bit AES key is wrapped using an ephemeral RSA-OAEP public key (SHA-256) and unwrapped only by the matching private key. (The actual Flask backend uses RSA-3072.)
            </p>
            <button
              type="button"
              onClick={runRsaOaepDemo}
              disabled={oaepState.busy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl theme-badge-accent text-xs font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${oaepState.busy ? 'animate-spin' : ''}`} />
              {oaepState.busy ? 'Generating Ephemeral Keypair…' : 'Wrap & Unwrap Sample AES Key (RSA-OAEP)'}
            </button>

            {oaepState.wrappedHex && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl theme-subtle border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase theme-text-muted">Original 256-bit AES Key</div>
                  <div className="text-xs font-mono theme-accent break-all mt-1">{oaepState.aesKeyHex}</div>
                </div>
                <div className="rounded-xl theme-subtle border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase theme-text-muted">RSA-OAEP Wrapped Key Blob</div>
                  <div className="text-[11px] font-mono theme-text-sec break-all mt-1">{oaepState.wrappedHex}</div>
                </div>
                <div className="rounded-xl theme-badge-success border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase">Unwrapped AES Key (Private Key)</div>
                  <div className="text-xs font-mono break-all mt-1">{oaepState.unwrappedHex}</div>
                  <div className="text-xs mt-1.5 font-medium">{oaepState.status}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rsa-pss' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono theme-text-muted mb-1.5">
                  Original Package String (Signed with Private Key)
                </label>
                <input
                  type="text"
                  value={pssMessage}
                  onChange={(e) => setPssMessage(e.target.value)}
                  className="w-full rounded-xl theme-input px-3.5 py-2 text-xs font-mono focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-mono theme-danger mb-1.5">
                  Tampered Package String (Attacker Modification)
                </label>
                <input
                  type="text"
                  value={pssTamperedMsg}
                  onChange={(e) => setPssTamperedMsg(e.target.value)}
                  className="w-full rounded-xl theme-input px-3.5 py-2 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={runRsaPssSign}
                disabled={pssState.busy}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl theme-badge-violet border theme-border text-xs font-semibold hover:opacity-90"
              >
                <FileSignature className="w-3.5 h-3.5" />
                {pssState.busy ? 'Signing…' : 'Sign Original Package (RSA-PSS)'}
              </button>

              {pssState.signatureHex && (
                <>
                  <button
                    type="button"
                    onClick={() => verifyRsaPss(false)}
                    className="px-4 py-2 rounded-xl theme-badge-success border theme-border text-xs font-semibold"
                  >
                    Verify Original
                  </button>
                  <button
                    type="button"
                    onClick={() => verifyRsaPss(true)}
                    className="px-4 py-2 rounded-xl theme-badge-danger border theme-border text-xs font-semibold"
                  >
                    Verify Tampered
                  </button>
                </>
              )}
            </div>

            {pssState.signatureHex && (
              <div className="space-y-3">
                <div className="rounded-xl theme-subtle border theme-border p-3">
                  <div className="text-[10px] font-mono uppercase theme-text-muted">RSA-PSS Digital Signature (Hex)</div>
                  <div className="text-[11px] font-mono theme-text-sec break-all mt-1">{pssState.signatureHex}</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pssState.verifyValid !== null && (
                    <div className="p-3 rounded-xl theme-badge-success border theme-border text-xs font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Original Signature: {pssState.verifyValid ? 'VALID (Accepted)' : 'INVALID'}
                    </div>
                  )}
                  {pssState.verifyTampered !== null && (
                    <div className="p-3 rounded-xl theme-badge-danger border theme-border text-xs font-mono flex items-center gap-2">
                      <XCircle className="w-4 h-4 shrink-0" />
                      Tampered Package: {pssState.verifyTampered ? 'VALID' : 'REJECTED (Signature Mismatch)'}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'hash' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono theme-text-muted mb-1.5">
                  Sample Record / Log String
                </label>
                <input
                  type="text"
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value)}
                  className="w-full rounded-xl theme-input px-3.5 py-2 text-xs font-mono focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-mono theme-text-muted mb-1.5">
                  Demo HMAC Key (Illustration Only)
                </label>
                <input
                  type="text"
                  value={hmacSecret}
                  onChange={(e) => setHmacSecret(e.target.value)}
                  className="w-full rounded-xl theme-input px-3.5 py-2 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div className="rounded-xl theme-subtle border theme-border p-3">
                <div className="text-[10px] font-mono uppercase theme-text-muted">
                  Unkeyed SHA-256 Digest (Anyone can recompute if a record is modified)
                </div>
                <div className="text-xs font-mono theme-text-sec break-all mt-1">{hashDigests.sha256}</div>
              </div>
              <div className="rounded-xl theme-subtle border theme-border p-3">
                <div className="text-[10px] font-mono uppercase theme-accent">
                  Keyed HMAC-SHA256 Tag (Requires server secret to forge; note: does not encrypt plaintext)
                </div>
                <div className="text-xs font-mono theme-accent break-all mt-1">{hashDigests.hmac}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
