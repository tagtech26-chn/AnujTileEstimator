import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Page hero. Pass `breadcrumb` ([{label, to?}]) for list pages, or `eyebrow` for the
 * calculator. `tagline` renders the small right-hand text (calculator hero).
 */
export default function PageHeader({ eyebrow, breadcrumb, title, subtitle, actions, tagline, titleClass = '' }) {
  // pages that pass neither get a default Dashboard > Title trail
  if (!eyebrow && !breadcrumb && title !== 'Dashboard') breadcrumb = [{ label: 'Dashboard', to: '/' }, { label: title }];
  return (
    <section className="page-hero">
      <div className="hero-inner">
        <div className="hero-text">
          {breadcrumb && (
            <nav className="crumbs" aria-label="Breadcrumb">
              {breadcrumb.map((c, i) => (
                <span key={c.label} className="crumb">
                  {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
                  {c.to ? <Link to={c.to}>{c.label}</Link> : <b>{c.label}</b>}
                </span>
              ))}
            </nav>
          )}
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1 className={`page-title ${titleClass}`.trim()}>{title}</h1>
          {subtitle && <p className="page-sub">{subtitle}</p>}
        </div>
        {actions && <div className="hero-actions">{actions}</div>}
      </div>
      {tagline && <div className="hero-tagline" aria-hidden="true">{tagline}</div>}
    </section>
  );
}
