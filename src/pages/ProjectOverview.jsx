import {
  UserPlus,
  ShoppingBag,
  ShoppingCart,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  FileLock2,
  ScrollText,
  FlaskConical,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Github,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import ProjectCard from '../components/ProjectCard';
import { OVERVIEW_SECTIONS, PROJECT_INFO, RBAC_MATRIX, REFERENCES } from '../data/project';

const FEATURE_ICONS = [
  UserPlus,
  ShoppingBag,
  ShoppingCart,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  FileLock2,
  ScrollText,
  FlaskConical,
];

export default function ProjectOverview() {
  return (
    <PageTransition
      title="Project Overview"
      description="Introduction, problem statement, objectives, proposed hybrid cryptography solution, security requirements, and key features of the Secure E-Commerce Transaction System."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        <section className="space-y-6">
          <SectionHeading
            eyebrow="1 · Project Introduction"
            title={PROJECT_INFO.title}
            description={PROJECT_INFO.subtitle}
          />

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <p className="text-sm sm:text-base theme-text font-medium leading-relaxed">
              {PROJECT_INFO.heroDescription}
            </p>
            <p className="text-sm theme-text-sec leading-relaxed">
              {OVERVIEW_SECTIONS.introduction.summary}
            </p>
            <div className="mt-2 px-4 py-3 rounded-xl theme-subtle border border-sky-500/40 ring-1 ring-sky-400/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-mono theme-text">
                <Github className="w-4 h-4 theme-accent shrink-0" />
                <span className="font-semibold">{PROJECT_INFO.github.repoName}</span>
                <span className="px-2 py-0.5 rounded-full theme-badge-accent text-[10px] uppercase">
                  GitHub Repo
                </span>
              </div>
              <a
                href={PROJECT_INFO.github.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl theme-btn-primary text-xs font-mono font-semibold shadow-sm"
              >
                <Github className="w-3.5 h-3.5" />
                View Source on GitHub
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 theme-badge-warning border theme-border flex items-start gap-4">
            <AlertTriangle className="w-5 h-5 theme-warning shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold theme-warning">
                Academic E-Commerce Prototype Scope
              </h3>
              <p className="text-xs sm:text-sm theme-text-sec leading-relaxed">
                {OVERVIEW_SECTIONS.introduction.prototypeNote}
              </p>
            </div>
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="2 · Problem Statement"
            title="Securing Online Transactions End-to-End"
          />
          <div className="glass-card rounded-2xl p-6 sm:p-8">
            <p className="text-base sm:text-lg theme-text-sec leading-relaxed font-heading">
              {OVERVIEW_SECTIONS.problemStatement}
            </p>
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="3 · Objectives"
            title="Core Engineering & Security Goals"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OVERVIEW_SECTIONS.objectives.map((obj, idx) => (
              <ProjectCard
                key={obj.title}
                badge={`Objective 0${idx + 1}`}
                title={obj.title}
                description={obj.description}
              />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="4 · Proposed Solution"
            title="Hybrid Cryptography Inside a TLS 1.3 Architecture"
            description="Defence in depth: transport encryption paired with application-layer authenticated encryption, asymmetric key wrapping, digital signatures, and atomic replay tracking."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OVERVIEW_SECTIONS.proposedSolution.map((item, idx) => (
              <div
                key={idx}
                className="glass-card rounded-xl p-5 flex items-start gap-3.5"
              >
                <span className="w-7 h-7 rounded-lg theme-badge-accent font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <p className="text-sm theme-text-sec leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="5 · Security Requirements"
            title="Security Property, Threat & Mechanism Mapping"
          />
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b theme-table-head text-xs font-mono uppercase tracking-wider theme-accent">
                    <th className="py-3.5 px-5">Security Property</th>
                    <th className="py-3.5 px-5">Threat</th>
                    <th className="py-3.5 px-5">Mechanism Used</th>
                    <th className="py-3.5 px-5">Expected Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y theme-border">
                  {OVERVIEW_SECTIONS.securityRequirements.map((row) => (
                    <tr key={row.property} className="hover:opacity-90">
                      <td className="py-3.5 px-5 font-semibold theme-text whitespace-nowrap">{row.property}</td>
                      <td className="py-3.5 px-5 theme-danger whitespace-nowrap">{row.threat}</td>
                      <td className="py-3.5 px-5 font-mono text-xs theme-accent">{row.mechanism}</td>
                      <td className="py-3.5 px-5 theme-text-sec">{row.expected}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="6 · Key Features"
            title="Application Capabilities & Security Controls"
            description="Complete academic e-commerce prototype supporting customer shopping flows, administrative security monitoring, and live cryptographic demonstrations."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {OVERVIEW_SECTIONS.keyFeatures.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <ProjectCard
                  key={feat.title}
                  icon={Icon}
                  title={feat.title}
                  description={feat.description}
                />
              );
            })}
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="Access Control"
            title="Role-Based Access Control (RBAC) Matrix"
            description="Least-privilege permissions across Guest, Customer, and Administrator roles. Unauthorized admin attempts return HTTP 403 and are logged."
          />
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b theme-table-head text-xs font-mono uppercase tracking-wider theme-text-sec">
                    <th className="py-3.5 px-5">Operation</th>
                    <th className="py-3.5 px-5">Guest</th>
                    <th className="py-3.5 px-5">Customer</th>
                    <th className="py-3.5 px-5">Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y theme-border">
                  {RBAC_MATRIX.map((row) => (
                    <tr key={row.operation}>
                      <td className="py-3 px-5 font-medium theme-text">{row.operation}</td>
                      {[row.guest, row.customer, row.admin].map((perm, i) => (
                        <td key={i} className="py-3 px-5 font-mono text-xs">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border theme-border ${
                              perm === 'Yes'
                                ? 'theme-badge-success'
                                : perm === 'No'
                                ? 'theme-badge-danger'
                                : 'theme-badge-warning'
                            }`}
                          >
                            {perm === 'Yes' && <CheckCircle2 className="w-3 h-3" />}
                            {perm}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section>
          <SectionHeading eyebrow="Standards & Literature" title="References" />
          <div className="glass-card rounded-2xl p-6 space-y-2.5">
            {REFERENCES.map((ref) => (
              <div
                key={ref.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b theme-border last:border-none text-xs sm:text-sm"
              >
                <div className="theme-text-sec">
                  <span className="font-mono theme-accent mr-2">{ref.id}</span>
                  {ref.citation}
                </div>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono theme-accent hover:opacity-80 shrink-0"
                >
                  Source
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
