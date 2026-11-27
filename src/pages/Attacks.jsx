import { Info } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import ThreatSection from '../sections/ThreatSection';
import CyberTerminal from '../sections/CyberTerminal';
import { ADDITIONAL_CONTROLS_NOTE } from '../data/attacks';

export default function Attacks() {
  return (
    <PageTransition
      title="Security Attacks & Defences"
      description="Interactive threat catalogue covering eavesdropping, tampering, replay attacks, RBAC violations, PBKDF2, HMAC-SHA256, price manipulation, IDOR, SQLi, XSS, CSRF, and TLS certificate validation."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        <SectionHeading
          eyebrow="Threat Modelling & Defence"
          title="Security Attacks and Layered Defences"
          description="Select any attack card to inspect how the attack works, which cryptographic or web security mechanism defends against it, and the expected rejection outcome."
        />

        <ThreatSection />

        <div className="glass-card rounded-2xl p-5 flex items-start gap-3.5 text-xs sm:text-sm theme-text-sec">
          <Info className="w-5 h-5 theme-accent shrink-0 mt-0.5" />
          <p className="leading-relaxed">{ADDITIONAL_CONTROLS_NOTE}</p>
        </div>

        <section className="space-y-6">
          <SectionHeading
            eyebrow="Simulated Event Log"
            title="Cybersecurity Event Terminal"
            description="Run simulated commands to preview how the prototype detects and logs TLS, replay, tampering, and RBAC violations."
          />
          <CyberTerminal />
        </section>
      </div>
    </PageTransition>
  );
}
