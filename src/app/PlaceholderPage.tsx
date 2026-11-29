/**
 * Placeholder page shown for routes that are not yet implemented.
 * Each placeholder clearly labels itself as "coming soon" so there is
 * no confusion about fake functionality.
 */

import { useNavigate } from 'react-router';
import { Card, Button } from '@/components/ui';
import { Construction, ArrowLeft } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  /** When true, shows a back-to-dashboard link */
  showBackLink?: boolean;
}

export function PlaceholderPage({ title, description, showBackLink = true }: PlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="py-12 sm:py-20 flex flex-col items-center justify-center px-4 w-full">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-mint/50 text-forest mb-1">
          <Construction size={28} />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-serif font-bold text-charcoal">{title}</h1>
          <p className="text-charcoal/60 text-base">{description}</p>
        </div>
        <Card className="bg-white/80 p-5">
          <p className="text-xs text-charcoal/55 leading-relaxed">
            <span className="font-semibold text-forest">Upcoming Feature</span> &bull; This section will be implemented in subsequent phases. All role permissions, navigation hierarchy, and layout anchors are fully wired.
          </p>
        </Card>
        {showBackLink && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft size={15} />}
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
