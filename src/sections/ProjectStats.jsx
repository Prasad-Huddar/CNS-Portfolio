import { Presentation, ShieldCheck } from 'lucide-react';
import { PROJECT_INFO } from '../data/project';

export default function ProjectStats() {
  return (
    <section id="project-highlights" className="py-12 border-y theme-border theme-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <div className="w-10 h-10 rounded-xl theme-badge-blue flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold theme-text">
                Project Documentation & Academic Scope
              </h3>
              <p className="text-xs theme-text-muted mt-1 leading-relaxed">
                {PROJECT_INFO.disclaimer} Download our official CNS Review 1 presentation below.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="/docs/Secure_ECommerce_CNS_Review1_v7.pptx"
              download="Secure_ECommerce_CNS_Review1_v7.pptx"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl theme-badge-accent text-xs font-medium hover:opacity-90"
            >
              <Presentation className="w-4 h-4" />
              Review 1 Deck (.pptx)
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
