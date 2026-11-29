/**
 * Public navigation bar for the JALSETU landing page.
 * Sticky top bar with smooth-scroll links to page sections
 * and CTA buttons that navigate to auth placeholder routes.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { JalsetuWordmark } from '@/components/ui';
import { Button } from '@/components/ui';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'About', href: '#problem' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Our Impact', href: '#impact' },
];

export function PublicNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function scrollTo(hash: string) {
    setMobileOpen(false);
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50
        transition-all duration-300 ease-[var(--ease-out-soft)]
        ${scrolled
          ? 'bg-ivory/90 backdrop-blur-lg shadow-[0_1px_3px_rgba(41,47,43,0.08)] border-b border-charcoal/5'
          : 'bg-transparent'
        }
      `}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between h-16 sm:h-18 px-5 sm:px-8">
        {/* Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-forest focus-visible:outline-offset-2 rounded"
          aria-label="Scroll to top"
        >
          <JalsetuWordmark size="sm" />
        </button>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="px-4 py-2 text-sm font-medium text-charcoal/70 hover:text-forest rounded-lg hover:bg-mint/30 transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="w-px h-6 bg-charcoal/10 mx-2" aria-hidden="true" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/signin')}
          >
            Sign In
          </Button>
          <Button
            size="sm"
            onClick={() => navigate('/get-started')}
          >
            Get Started
          </Button>
        </nav>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-mint/40 transition-colors cursor-pointer"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 top-16 bg-charcoal/20 backdrop-blur-sm z-40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            className="md:hidden absolute top-full left-0 right-0 z-50 bg-ivory border-b border-charcoal/8 shadow-[var(--shadow-dropdown)]"
            aria-label="Mobile navigation"
          >
            <div className="px-5 py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.href}
                  onClick={() => scrollTo(link.href)}
                  className="block w-full text-left px-4 py-3 text-base font-medium text-charcoal/70 hover:text-forest hover:bg-mint/30 rounded-lg transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
              <div className="border-t border-charcoal/8 pt-3 mt-3 flex flex-col gap-2">
                <Button
                  variant="outline"
                  onClick={() => { setMobileOpen(false); navigate('/signin'); }}
                  className="w-full"
                >
                  Sign In
                </Button>
                <Button
                  onClick={() => { setMobileOpen(false); navigate('/get-started'); }}
                  className="w-full"
                >
                  Get Started
                </Button>
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
