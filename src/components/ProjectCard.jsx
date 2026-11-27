import { motion } from 'framer-motion';

export default function ProjectCard({ icon: Icon, title, description, badge, children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35 }}
      className={`glass-card glass-card-hover rounded-2xl p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        {Icon && (
          <div className="w-10 h-10 rounded-xl theme-badge-accent flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
        {badge && (
          <span className="px-2.5 py-1 rounded-md theme-subtle border theme-border text-[11px] font-mono theme-accent">
            {badge}
          </span>
        )}
      </div>
      {title && <h3 className="text-lg font-semibold theme-text font-display mb-2">{title}</h3>}
      {description && <p className="text-sm theme-text-muted leading-relaxed">{description}</p>}
      {children}
    </motion.div>
  );
}
