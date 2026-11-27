import { GraduationCap } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import TeamCard from '../components/TeamCard';
import { TEAM_MEMBERS, TEAM_META } from '../data/team';

export default function Team() {
  return (
    <PageTransition
      title="Team Members"
      description="Meet the four Computer Science and Engineering students at KLE Technological University, Hubballi behind the Secure E-Commerce Transaction System CNS project."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <SectionHeading
            eyebrow={TEAM_META.label}
            title="Meet Our Project Team"
            description="Designed and developed collaboratively for the Cryptography and Network Security (CNS) course project."
          />

          <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 text-xs shrink-0 mb-8 lg:mb-10">
            <GraduationCap className="w-5 h-5 theme-accent shrink-0" />
            <div>
              <div className="font-semibold theme-text">{TEAM_META.institution}</div>
              <div className="theme-text-muted font-mono text-[11px]">{TEAM_META.department}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TEAM_MEMBERS.map((member, idx) => (
            <TeamCard key={member.id} member={member} index={idx} />
          ))}
        </div>

        <div className="glass-card rounded-2xl p-5 text-center text-xs theme-text-muted font-mono">
          {TEAM_META.course} · {TEAM_META.department} · {TEAM_META.institution}
        </div>
      </div>
    </PageTransition>
  );
}
