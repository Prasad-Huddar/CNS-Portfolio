import { motion } from 'framer-motion';
import { Clock, Linkedin, ExternalLink } from 'lucide-react';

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

        <div className="mt-4 pt-4 border-t theme-border grid grid-cols-2 gap-3 text-xs">
          <a
            href={member.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label={`${member.name} on LinkedIn`}
            className="rounded-lg theme-badge-accent px-3 py-2 flex flex-col justify-center hover:opacity-90 transition-opacity"
          >
            <span className="font-mono uppercase text-[10px] opacity-85 flex items-center gap-1">
              <Linkedin className="w-3 h-3 shrink-0" />
              LinkedIn
            </span>
            <span className="font-mono font-semibold mt-0.5 inline-flex items-center gap-1">
              Profile
              <ExternalLink className="w-3 h-3 shrink-0" />
            </span>
          </a>
          <div className="rounded-lg theme-subtle border theme-border px-3 py-2">
            <span className="block theme-text-muted font-mono uppercase text-[10px]">Roll No.</span>
            <span className="block theme-accent font-mono font-semibold mt-0.5">{member.rollNumber}</span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t theme-border space-y-0.5 text-xs">
          <p className="theme-text-sec font-medium">Computer Science and Engineering (CSE)</p>
          <p className="theme-text-muted">KLE Technological University, Hubballi</p>
        </div>
      </div>
    </motion.article>
  );
}
