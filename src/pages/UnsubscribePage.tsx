import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Loader2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { resubscribeByToken, unsubscribeByToken } from '@/lib/api';
import { Button } from '@/components/ui/button';

export function UnsubscribePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() || '';

  const [status, setStatus] = useState<'loading' | 'unsubscribed' | 'resubscribed' | 'invalid'>(
    'loading'
  );
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus('invalid');
      return;
    }
    let active = true;
    unsubscribeByToken(token)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setStatus('invalid');
        } else {
          setEmail(res.email);
          setStatus('unsubscribed');
        }
      })
      .catch(() => {
        if (active) setStatus('invalid');
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleResubscribe() {
    if (!token) return;
    setBusy(true);
    try {
      const res = await resubscribeByToken(token);
      if (res) {
        setEmail(res.email);
        setStatus('resubscribed');
        toast.success('You have been re-subscribed to the Studio Channel.');
      }
    } catch (err) {
      toast.error((err as Error).message || 'Could not re-subscribe. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-20 sm:py-28">
      <div className="border border-[#E5E5E5] bg-white p-8 sm:p-12 space-y-6">
        <div className="border-b border-[#E5E5E5] pb-5">
          <img
            src="/assets/brand/logo-black.png"
            alt="Ofentse Seshabela Studio | Projects"
            className="h-8 w-auto object-contain"
          />
        </div>

        {status === 'loading' && (
          <div className="flex items-center gap-3 py-6 text-sm text-[#525252]">
            <Loader2 className="h-4 w-4 animate-spin text-[#111111]" />
            <span>Updating your Studio Channel subscription preferences...</span>
          </div>
        )}

        {status === 'unsubscribed' && (
          <div className="space-y-4">
            <div className="inline-flex h-10 w-10 items-center justify-center border border-[#111111]">
              <Check className="h-4 w-4 text-[#111111]" />
            </div>
            <h1 className="font-serif text-3xl text-[#111111]">You have been unsubscribed</h1>
            <p className="text-sm leading-relaxed text-[#525252]">
              <strong>{email}</strong> has been removed from the Ofentse Seshabela Studio and
              Projects mailing list. You will no longer receive exhibition alerts or studio
              newsletters.
            </p>
            <div className="flex flex-wrap gap-3 pt-3">
              <Button variant="outline" onClick={handleResubscribe} disabled={busy}>
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
                Re-subscribe
              </Button>
              <Button asChild variant="subtle">
                <Link to="/exhibitions">Return to Exhibitions</Link>
              </Button>
            </div>
          </div>
        )}

        {status === 'resubscribed' && (
          <div className="space-y-4">
            <div className="inline-flex h-10 w-10 items-center justify-center bg-[#111111] text-white">
              <Check className="h-4 w-4" />
            </div>
            <h1 className="font-serif text-3xl text-[#111111]">Welcome back to the Studio Channel</h1>
            <p className="text-sm leading-relaxed text-[#525252]">
              <strong>{email}</strong> is active again. We will keep you informed of upcoming
              exhibitions and UMphakathi programmes.
            </p>
            <div className="pt-2">
              <Button asChild>
                <Link to="/">Explore the Studio</Link>
              </Button>
            </div>
          </div>
        )}

        {status === 'invalid' && (
          <div className="space-y-4">
            <h1 className="font-serif text-3xl text-[#111111]">Unsubscribe link not recognised</h1>
            <p className="text-sm leading-relaxed text-[#525252]">
              This unsubscribe link is missing a valid token or has expired. If you still wish to
              opt out of studio emails, please write to{' '}
              <a href="mailto:ogseshabela@gmail.com" className="underline text-[#111111]">
                ogseshabela@gmail.com
              </a>
              .
            </p>
            <div className="pt-2">
              <Button asChild variant="outline">
                <Link to="/">Back to Studio Home</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
