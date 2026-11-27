import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Maximize2, X } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SectionHeading from '../components/SectionHeading';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from '../data/gallery';

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const visibleItems =
    activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <PageTransition
      title="Project Gallery"
      description="Live screenshots from the SecureShop Flask application across Storefront, Login, Product Catalogue, Order History, Admin Dashboard, Security Logs, and Admin Crypto Lab."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <SectionHeading
          eyebrow="Application Showcase"
          title="Project UI Gallery"
          description="Actual captured screenshots from our SecureShop Flask prototype across customer shopping flows, RBAC administration, HMAC-SHA256 audit logs, and the live Admin Crypto Lab."
        />

        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border ${
                activeCategory === cat
                  ? 'theme-badge-accent'
                  : 'glass-card theme-text-muted hover:theme-text'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setLightboxItem(item)}
              className="group cursor-pointer glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full theme-subtle border-b theme-border overflow-hidden">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full cyber-grid-bg flex flex-col items-center justify-center p-6 text-center relative">
                    <div className="relative w-12 h-12 rounded-2xl theme-badge-accent flex items-center justify-center mb-3">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div className="relative text-xs font-mono theme-accent">{item.placeholderTag}</div>
                    <div className="relative text-[11px] font-mono theme-text-muted mt-1">
                      Optional screenshot slot
                    </div>
                  </div>
                )}

                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-md glass-card text-[10px] font-mono theme-text">
                    {item.category}
                  </span>
                </div>

                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg glass-card theme-accent">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono theme-accent-blue">{item.route}</div>
                  <h3 className="text-base font-bold font-display theme-text mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs theme-text-muted mt-1.5 leading-relaxed">{item.description}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 border-b theme-border flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono theme-accent uppercase">
                    {lightboxItem.category} · {lightboxItem.route}
                  </span>
                  <h4 className="text-lg font-bold font-display theme-text">{lightboxItem.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Close preview modal"
                  className="p-2 rounded-lg theme-subtle border theme-border theme-text-sec hover:theme-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
                {lightboxItem.image ? (
                  <img
                    src={lightboxItem.image}
                    alt={lightboxItem.title}
                    className="w-full h-full max-h-[75vh] object-contain"
                  />
                ) : (
                  <div className="cyber-grid-bg w-full aspect-[16/9] flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-sky-500/35 flex items-center justify-center text-sky-300 mb-4">
                      <ImageIcon className="w-7 h-7" />
                    </div>
                    <div className="text-sm font-mono text-sky-300">{lightboxItem.placeholderTag}</div>
                    <p className="text-xs text-slate-400 max-w-md mt-2 leading-relaxed">
                      {lightboxItem.description}
                    </p>
                    <code className="mt-4 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                      Upload target: {lightboxItem.uploadHint}
                    </code>
                  </div>
                )}
              </div>

              <div className="px-5 py-3 border-t theme-border text-xs theme-text-muted">
                {lightboxItem.description}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
