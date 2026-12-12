import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { subscribeToStudioChannel } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface StudioChannelSignupProps {
  source: 'about' | 'exhibitions' | 'footer';
  heading?: string;
  description?: string;
  variant?: 'band' | 'card' | 'footer';
  className?: string;
}

export function StudioChannelSignup({
  source,
  heading = 'Newsletter',
  description = 'Stay informed about all the latest news and upcoming events.',
  variant = 'card',
  className,
}: StudioChannelSignupProps) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedToken, setConfirmedToken] = useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string>('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const sub = await subscribeToStudioChannel(email, fullName, source);
      setConfirmedToken(sub.unsubscribe_token);
      setConfirmedEmail(sub.email);
      setEmail('');
      setFullName('');
      toast.success('Subscribed to the Studio Channel. Welcome email sent.');
    } catch (err) {
      toast.error((err as Error).message || 'Unable to subscribe right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={cn(
        variant === 'card' && 'border border-[#E5E5E5] bg-white p-6 sm:p-10',
        variant === 'band' && 'border-y border-[#E5E5E5] bg-white py-12 px-6 sm:px-10',
        variant === 'footer' && 'border border-[#E5E5E5] bg-[#FAFAFA] p-6 sm:p-8',
        className
      )}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5 space-y-2">
          <h3 className="font-serif text-2xl sm:text-[28px] leading-tight text-[#111111]">
            {heading}
          </h3>
          <p className="text-sm text-[#525252] leading-relaxed max-w-md">{description}</p>
        </div>

        <div className="lg:col-span-7">
          {confirmedToken ? (
            <div className="border border-[#111111] bg-[#FAFAFA] p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#111111]">
                <Check className="h-4 w-4" />
                <span>Received — Check your inbox ({confirmedEmail})</span>
              </div>
              <p className="text-xs text-[#525252] leading-relaxed">
                You are now on the studio dispatch list. A welcome note with your one-click opt-out
                link is on its way—you can also adjust your preference anytime via{' '}
                <Link
                  to={`/unsubscribe?token=${confirmedToken}`}
                  className="underline text-[#111111] hover:opacity-75"
                >
                  one-click unsubscribe
                </Link>
                .
              </p>
              <button
                type="button"
                onClick={() => setConfirmedToken(null)}
                className="text-xs text-[#525252] underline hover:text-[#111111]"
              >
                Add another email address
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label htmlFor={`channel-name-${source}`} className="sr-only">
                  Your name (optional)
                </label>
                <Input
                  id={`channel-name-${source}`}
                  type="text"
                  placeholder="Name (optional)"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
              </div>
              <div className="sm:col-span-5">
                <label htmlFor={`channel-email-${source}`} className="sr-only">
                  Email address
                </label>
                <Input
                  id={`channel-email-${source}`}
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Joining...</span>
                    </>
                  ) : (
                    'Subscribe'
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
