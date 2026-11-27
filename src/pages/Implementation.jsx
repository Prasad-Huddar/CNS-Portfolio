import { useState } from 'react';
import { Code2, Database, Lock, Server, ShieldCheck, FlaskConical, Info, Github, ExternalLink, Copy, Check } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import { PROJECT_STACK, REPORTED_MODULES, PORTFOLIO_STACK_NOTE } from '../data/implementation';
import { PROJECT_INFO } from '../data/project';

const CATEGORY_ICONS = {
  Backend: Server,
  'Frontend (Original App)': Code2,
  Database: Database,
  Cryptography: Lock,
  'Security Layers': ShieldCheck,
  'Testing & Analysis': FlaskConical,
};

export default function Implementation() {
  const [copiedClone, setCopiedClone] = useState(false);
  const cloneCommand = `git clone ${PROJECT_INFO.github.cloneUrl}`;

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(cloneCommand);
      setCopiedClone(true);
      setTimeout(() => setCopiedClone(false), 2000);
    } catch {
      setCopiedClone(false);
    }
  };

  return (
    <PageTransition
      title="Implementation & Technology"
      description="Technology stack of the Secure E-Commerce Transaction System (Python, Flask, SQLite, Bootstrap 5, PyCA cryptography, Pytest, Wireshark) and modular backend architecture."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        <SectionHeading
          eyebrow="Implementation & Technology Stack"
          title="Original Project Stack & Modular Architecture"
          description="The Secure E-Commerce Transaction System prototype is built with Python, Flask, SQLAlchemy, SQLite, Bootstrap 5, and the Python cryptography library."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6 theme-badge-accent flex items-start gap-4">
            <Info className="w-5 h-5 theme-accent shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold theme-text">{PORTFOLIO_STACK_NOTE.title}</h3>
              <p className="text-xs sm:text-sm theme-text-sec mt-1 leading-relaxed">
                {PORTFOLIO_STACK_NOTE.description}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 flex flex-col justify-between gap-4 border-sky-500/50 ring-2 ring-sky-400/25">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl theme-badge-accent flex items-center justify-center shrink-0">
                  <Github className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold theme-text">Project GitHub Repository</h3>
                    <span className="px-2 py-0.5 rounded-full theme-badge-accent text-[10px] font-mono uppercase">
                      Source
                    </span>
                  </div>
                  <p className="text-[11px] font-mono theme-accent mt-0.5">{PROJECT_INFO.github.repoName}</p>
                </div>
              </div>
              <a
                href={PROJECT_INFO.github.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg theme-btn-primary text-xs font-semibold shrink-0 shadow-sm"
              >
                Open Repo
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl theme-subtle border theme-border text-[11px] font-mono theme-text-sec">
              <code className="truncate">{cloneCommand}</code>
              <button
                type="button"
                onClick={handleCopyClone}
                aria-label="Copy git clone command"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md glass-card theme-accent hover:opacity-90 shrink-0"
              >
                {copiedClone ? <Check className="w-3.5 h-3.5 theme-success" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedClone ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROJECT_STACK.map((group) => {
            const Icon = CATEGORY_ICONS[group.category] || Code2;
            return (
              <div key={group.category} className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b theme-border">
                  <div className="w-9 h-9 rounded-xl theme-badge-accent flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-bold font-display theme-text">{group.category}</h3>
                </div>

                <div className="space-y-3">
                  {group.items.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl theme-subtle border theme-border p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold theme-text">{item.name}</span>
                        <span className="text-[11px] font-mono theme-accent">{item.role}</span>
                      </div>
                      <p className="text-xs theme-text-muted mt-1.5 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <section>
          <SectionHeading
            eyebrow="Modular Backend Structure"
            title="Reported Application Modules"
            description="Logical separation between Flask routes, business/order services, cryptographic primitives, database models, and protected instance secrets."
          />

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="divide-y theme-border">
              {REPORTED_MODULES.map((mod) => (
                <div
                  key={mod.path}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <code className="text-xs sm:text-sm font-mono theme-accent font-semibold">
                    {mod.path}
                  </code>
                  <p className="text-xs sm:text-sm theme-text-sec sm:max-w-2xl sm:text-right">
                    {mod.responsibility}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
