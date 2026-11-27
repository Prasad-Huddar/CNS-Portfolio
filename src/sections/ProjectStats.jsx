import { ShieldCheck } from 'lucide-react';
import { PROJECT_INFO } from '../data/project';

export default function ProjectStats() {
  return (
    <section id="project-highlights" className="py-12 border-y theme-border theme-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-2xl p-6 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl theme-badge-blue flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold theme-text">Academic Prototype Scope</h3>
            <p className="text-xs theme-text-muted mt-1 leading-relaxed">
              {PROJECT_INFO.disclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
