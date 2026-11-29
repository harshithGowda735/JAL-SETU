/**
 * JALSETU landing page footer.
 * Contains mission statement, navigation links and contact placeholders.
 */

import { JalsetuWordmark } from '@/components/ui';
import { Mail, MapPin } from 'lucide-react';

const FOOTER_NAV = {
  Platform: [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'For Organizations', href: '#platform-overview' },
    { label: 'Our Impact', href: '#impact' },
  ],
  Resources: [
    { label: 'Documentation', href: '/docs', placeholder: true },
    { label: 'API Reference', href: '/api', placeholder: true },
    { label: 'Support', href: '/support', placeholder: true },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy', placeholder: true },
    { label: 'Terms of Service', href: '/terms', placeholder: true },
    { label: 'Accessibility', href: '/accessibility', placeholder: true },
  ],
};

function scrollTo(hash: string) {
  const id = hash.replace('#', '');
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function Footer() {
  return (
    <footer className="bg-charcoal text-ivory/80" role="contentinfo">
      {/* Main footer */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-5">
            <JalsetuWordmark size="md" variant="light" />
            <p className="text-ivory/50 text-sm leading-relaxed max-w-sm">
              Bridging schools to a healthier tomorrow. JALSETU helps organisations
              monitor and maintain school drinking water, sanitation and hygiene
              facilities — so every child has access to clean water and safe,
              well-maintained infrastructure.
            </p>
            <div className="flex flex-col gap-2 text-sm text-ivory/40">
              <span className="inline-flex items-center gap-2">
                <Mail size={14} />
                <span>contact@jalsetu.org <span className="text-ivory/25">(placeholder)</span></span>
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin size={14} />
                <span>India <span className="text-ivory/25">(placeholder)</span></span>
              </span>
            </div>
          </div>

          {/* Nav columns */}
          {Object.entries(FOOTER_NAV).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-ivory font-semibold text-sm uppercase tracking-wider mb-4 font-sans">
                {heading}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith('#') ? (
                      <button
                        onClick={() => scrollTo(link.href)}
                        className="text-sm text-ivory/50 hover:text-ivory transition-colors cursor-pointer"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <span className="text-sm text-ivory/50 hover:text-ivory transition-colors cursor-default">
                        {link.label}
                        {'placeholder' in link && (
                          <span className="text-ivory/25 text-xs ml-1">(soon)</span>
                        )}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-ivory/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/30">
          <p>&copy; {new Date().getFullYear()} JALSETU. All rights reserved.</p>
          <p>
            Built for schools, by people who believe every child deserves clean water.
          </p>
        </div>
      </div>
    </footer>
  );
}
