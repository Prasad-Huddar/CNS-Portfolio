import { useState } from 'react';
import {
  Lock,
  KeyRound,
  FileSignature,
  Key,
  ShieldCheck,
  GlobeLock,
  UserCheck,
  Clock,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import SecurityCard from '../components/SecurityCard';
import CryptographyPlayground from '../sections/CryptographyPlayground';
import { SECURITY_MECHANISMS } from '../data/security';

const MECHANISM_ICONS = {
  'aes-256-gcm': Lock,
  'rsa-oaep': KeyRound,
  'rsa-pss': FileSignature,
  pbkdf2: Key,
  'hmac-sha256': ShieldCheck,
  'tls-1-3': GlobeLock,
  rbac: UserCheck,
  'replay-protection': Clock,
};

export default function Security() {
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Encryption & Keys', 'Authentication & Integrity', 'Network & Access'];

  const matchesCategory = (item) => {
    if (filter === 'All') return true;
    if (filter === 'Encryption & Keys') return ['aes-256-gcm', 'rsa-oaep'].includes(item.id);
    if (filter === 'Authentication & Integrity')
      return ['rsa-pss', 'pbkdf2', 'hmac-sha256'].includes(item.id);
    if (filter === 'Network & Access') return ['tls-1-3', 'rbac', 'replay-protection'].includes(item.id);
    return true;
  };

  const filtered = SECURITY_MECHANISMS.filter(matchesCategory);

  return (
    <PageTransition
      title="Security Concepts"
      description="Interactive breakdown of AES-256-GCM, RSA-OAEP, RSA-PSS, PBKDF2-HMAC-SHA256, HMAC-SHA256, TLS 1.3, RBAC, and Nonce-Based Replay Protection."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        <div>
          <SectionHeading
            eyebrow="Cryptographic & Network Security Mechanisms"
            title="Eight Layered Security Primitives"
            description="Every algorithm and protocol in the prototype serves a distinct security property. Expand any card to inspect exact reported key sizes, padding schemes, and backend modules."
          />

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border ${
                  filter === cat
                    ? 'theme-badge-accent'
                    : 'glass-card theme-text-muted hover:theme-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {filtered.map((mech) => (
              <SecurityCard
                key={mech.id}
                mechanism={mech}
                icon={MECHANISM_ICONS[mech.id] || Lock}
              />
            ))}
          </div>
        </div>

        <section className="pt-4">
          <SectionHeading
            eyebrow="Hands-On Education"
            title="Interactive Cryptography Playground"
            description="Experiment with live browser Web Crypto API demonstrations of AES-256-GCM authenticated encryption, RSA-OAEP key wrapping, RSA-PSS signatures, and HMAC-SHA256."
          />
          <CryptographyPlayground />
        </section>
      </div>
    </PageTransition>
  );
}
