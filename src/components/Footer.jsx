import { Link } from 'react-router-dom';
import { ShieldCheck, Presentation, Github, ExternalLink } from 'lucide-react';
import { PROJECT_INFO } from '../data/project';

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Project Overview', to: '/project' },
  { label: 'System Architecture', to: '/architecture' },
  { label: 'Security Concepts', to: '/security' },
  { label: 'Attacks & Defences', to: '/attacks' },
  { label: 'Transaction Workflow', to: '/workflow' },
  { label: 'Tech Stack & Modules', to: '/implementation' },
  { label: 'Testing & Results', to: '/testing' },
  { label: 'Team Members', to: '/team' },
  { label: 'Project Gallery', to: '/gallery' },
];

export default function Footer() {
  return (
    <footer className="border-t theme-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5 theme-text">
              <div className="w-9 h-9 rounded-xl theme-badge-accent flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-base leading-snug theme-text">
                  Secure E-Commerce Transaction System
                </div>
                <div className="text-xs theme-accent font-mono">
                  Using Hybrid Cryptography and TLS
                </div>
              </div>
            </div>
            <div className="text-sm theme-text-sec pt-2 space-y-1">
              <p>{PROJECT_INFO.course}</p>
              <p>{PROJECT_INFO.department}</p>
              <p className="theme-text font-medium">{PROJECT_INFO.institution}</p>
              <p className="font-mono text-xs theme-accent">
                Academic Year {PROJECT_INFO.academicYear}
              </p>
            </div>
            <p className="text-xs theme-text-muted pt-2 leading-relaxed max-w-md">
              Academic e-commerce prototype designed for Cryptography and Network Security coursework.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-mono uppercase tracking-wider theme-text-sec mb-4">
              Portfolio Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="theme-text-sec hover:theme-accent inline-block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider theme-text-sec mb-4">
              Project Resources
            </h3>
            <a
              href={PROJECT_INFO.github.url}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col gap-1.5 px-3.5 py-3 rounded-xl theme-badge-accent ring-1 ring-sky-400/30 hover:opacity-95 text-xs shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-semibold">
                  <Github className="w-4 h-4 shrink-0" />
                  <span>Source Code on GitHub</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </div>
              <span className="text-[10px] font-mono opacity-85 truncate">
                {PROJECT_INFO.github.repoName}
              </span>
            </a>
            <a
              href="/docs/Secure_ECommerce_CNS_Review1_v7.pptx"
              download="Secure_ECommerce_CNS_Review1_v7.pptx"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl glass-card glass-card-hover text-xs theme-text"
            >
              <Presentation className="w-4 h-4 theme-accent shrink-0" />
              <span>Download Review 1 PPTX</span>
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t theme-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs theme-text-muted">
          <p className="theme-text-sec italic">
            “Designed and developed as part of our CNS Course Project.”
          </p>
          <p className="font-mono">
            {PROJECT_INFO.courseCode} · {PROJECT_INFO.academicYear} · {PROJECT_INFO.institution}
          </p>
        </div>
      </div>
    </footer>
  );
}
