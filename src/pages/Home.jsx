import { Link } from 'react-router-dom';
import {
  Lock,
  Layers,
  GitBranch,
  ShieldAlert,
  BarChart3,
  Cpu,
  Users,
  Images,
  ArrowRight,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import HeroSection from '../sections/HeroSection';
import ProjectStats from '../sections/ProjectStats';
import ProjectWalkthroughPlayer from '../components/ProjectWalkthroughPlayer';

const QUICK_ROUTES = [
  {
    to: '/project',
    title: 'Project Overview',
    desc: 'Problem statement, objectives, RBAC matrix, and nine prototype features.',
    icon: Layers,
    tag: 'Overview',
  },
  {
    to: '/architecture',
    title: 'System Architecture',
    desc: 'Interactive 3-tier Flask/SQLite diagram & hybrid key-wrapping pipeline.',
    icon: Cpu,
    tag: '3-Tier SVG',
  },
  {
    to: '/security',
    title: 'Cryptographic Concepts',
    desc: 'Deep dive into AES-256-GCM, RSA-OAEP, RSA-PSS, PBKDF2, HMAC & TLS 1.3.',
    icon: Lock,
    tag: '8 Mechanisms',
  },
  {
    to: '/workflow',
    title: 'Transaction Workflow',
    desc: 'Step-by-step animated 17-stage client and server verification flow.',
    icon: GitBranch,
    tag: '17 Steps',
  },
  {
    to: '/attacks',
    title: 'Attacks & Defences',
    desc: 'Interactive threat simulator covering eavesdropping, tampering, replay & IDOR.',
    icon: ShieldAlert,
    tag: '15 Scenarios',
  },
  {
    to: '/testing',
    title: 'Testing & Audit Results',
    desc: '84 reported pytest checks, charts, and T01–T10 official CNS test cases.',
    icon: BarChart3,
    tag: '84 Passed',
  },
  {
    to: '/team',
    title: 'Project Team',
    desc: 'Meet the four CSE students behind the CNS course project at KLE Tech.',
    icon: Users,
    tag: '4 Members',
  },
  {
    to: '/gallery',
    title: 'Project Gallery',
    desc: 'Live screenshots from the SecureShop Flask application & Admin Crypto Lab.',
    icon: Images,
    tag: '10 Screenshots',
  },
];

export default function Home() {
  return (
    <PageTransition
      title="Home"
      description="Secure E-Commerce Transaction System Using Hybrid Cryptography and TLS — KLE Technological University CNS Project Portfolio (2026–2027)."
    >
      <div className="-mt-20 pt-16 theme-page">
        <HeroSection />
        <ProjectStats />
        <ProjectWalkthroughPlayer />

        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Architecture & Showcase"
            title="Explore Every Layer of the Portfolio"
            description="Navigate through the cryptographic design, interactive transaction timeline, threat defences, reported test metrics, and implementation stack."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_ROUTES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="w-10 h-10 rounded-xl theme-badge-accent flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2 py-0.5 rounded-md theme-subtle border theme-border text-[10px] font-mono theme-text-muted">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="text-base font-bold font-display theme-text">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs theme-text-muted leading-relaxed">{item.desc}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t theme-border inline-flex items-center gap-1.5 text-xs font-medium theme-accent">
                    <span>Open section</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
