import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

export default function TeamCard({ member, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[4/4.3] w-full overflow-hidden theme-subtle border-b theme-border">
        {member.photo ? (
          <img
            src={member.photo}
            alt={`${member.name} — Project Development Team`}
            style={{
              objectPosition: member.objectPosition || '50% 25%',
              transformOrigin: member.transformOrigin || '50% 35%',
            }}
            className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
              member.scaleClass || 'scale-100 group-hover:scale-[1.04]'
            }`}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center relative cyber-grid-bg px-6 text-center">
            <div className="relative w-24 h-24 rounded-2xl theme-badge-accent flex items-center justify-center mb-3">
              <span className="font-display text-3xl font-bold tracking-tight">
                {member.initials}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full theme-subtle border theme-border text-[11px] font-mono theme-text-muted">
              <Clock className="w-3 h-3 theme-accent" />
              Photo to be uploaded
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold theme-text font-display">
            {member.name}
          </h3>
        </div>

        <dl className="mt-4 pt-4 border-t theme-border grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg theme-subtle border theme-border px-3 py-2">
            <dt className="theme-text-muted font-mono uppercase text-[10px]">USN</dt>
            <dd className="theme-text font-mono font-semibold mt-0.5">{member.usn}</dd>
          </div>
          <div className="rounded-lg theme-subtle border theme-border px-3 py-2">
            <dt className="theme-text-muted font-mono uppercase text-[10px]">Roll No.</dt>
            <dd className="theme-accent font-mono font-semibold mt-0.5">{member.rollNumber}</dd>
          </div>
        </dl>

        <div className="mt-3 pt-3 border-t theme-border space-y-0.5 text-xs">
          <p className="theme-text-sec font-medium">Computer Science and Engineering (CSE)</p>
          <p className="theme-text-muted">KLE Technological University, Hubballi</p>
        </div>
      </div>
    </motion.article>
  );
}
