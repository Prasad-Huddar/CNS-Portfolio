export default function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-3xl mb-10 ${alignment}`}>
      {eyebrow && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full theme-badge-accent text-xs font-mono uppercase tracking-wider mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {eyebrow}
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold theme-text font-display leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 theme-text-muted text-sm sm:text-base leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
