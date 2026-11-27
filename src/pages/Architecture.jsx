import { ShieldAlert } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import ArchitectureDiagram from '../components/ArchitectureDiagram';
import AnimatedArchitectureFlow from '../components/AnimatedArchitectureFlow';

export default function Architecture() {
  return (
    <PageTransition
      title="System Architecture"
      description="Interactive three-tier client-server-database architecture diagram and hybrid cryptography key-wrapping pipeline."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <SectionHeading
          eyebrow="System Architecture"
          title="Three-Layer Architecture & Hybrid Key Management"
          description="Watch the live animated request and cryptographic flow across the browser client, Flask application server, and SQLite database."
        />

        <AnimatedArchitectureFlow />

        <ArchitectureDiagram />

        <div className="glass-card rounded-2xl p-6 flex items-start gap-4">
          <ShieldAlert className="w-5 h-5 theme-accent shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs sm:text-sm theme-text-sec leading-relaxed">
            <div className="font-semibold theme-text">Key Storage & Execution Boundary Notes</div>
            <p>
              Server RSA private keys, development certificates, and <code className="theme-accent">hmac_secret.key</code> reside strictly inside the server <code className="theme-accent">instance/</code> directory outside public static assets. Browser clients never receive server private keys or HMAC secrets.
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
