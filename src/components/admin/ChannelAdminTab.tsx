import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search, Send } from 'lucide-react';
import { toast } from 'sonner';
import { sendChannelBroadcast } from '@/lib/api';
import type { ChannelSubscriber } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface Props {
  subscribers: ChannelSubscriber[];
}

export function ChannelAdminTab({ subscribers }: Props) {
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [headline, setHeadline] = useState('');
  const [message, setMessage] = useState('');
  const [featuredUrl, setFeaturedUrl] = useState('');
  const [sending, setSending] = useState(false);

  const activeSubscribers = useMemo(
    () => subscribers.filter((s) => s.is_subscribed),
    [subscribers]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (s) =>
        (s.email || '').toLowerCase().includes(q) ||
        (s.full_name || '').toLowerCase().includes(q) ||
        (s.source || '').toLowerCase().includes(q)
    );
  }, [subscribers, search]);

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    if (activeSubscribers.length === 0) {
      toast.error('There are no active subscribers to send to.');
      return;
    }
    setSending(true);
    try {
      const res = await sendChannelBroadcast({
        subject: subject.trim(),
        headline: headline.trim(),
        message: message.trim(),
        featuredUrl: featuredUrl.trim() || undefined,
      });
      toast.success(
        `Studio Channel broadcast dispatched to ${res.sentCount} active subscriber(s) with unique unsubscribe links.`
      );
      setSubject('');
      setHeadline('');
      setMessage('');
      setFeaturedUrl('');
    } catch (err) {
      toast.error((err as Error).message || 'Failed to send broadcast.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Compose & Send Broadcast */}
      <div className="lg:col-span-6 space-y-5">
        <div>
          <h2 className="font-serif text-2xl text-[#111111]">Studio Channel Broadcaster</h2>
          <p className="text-xs text-[#737373]">
            Compose an exhibition alert or studio newsletter. Each email automatically embeds that
            subscriber&apos;s unique one-click /unsubscribe?token=... link.
          </p>
        </div>

        <form onSubmit={handleBroadcast} className="border border-[#E5E5E5] bg-white p-6 space-y-4">
          <div>
            <Label htmlFor="bc-subject">Email Subject Line *</Label>
            <Input
              id="bc-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Opening Invitation: Genesis at 101 Plein Street"
            />
          </div>

          <div>
            <Label htmlFor="bc-headline">Exhibition / Update Headline *</Label>
            <Input
              id="bc-headline"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. You are invited to our seasonal Cape Town opening"
            />
          </div>

          <div>
            <Label htmlFor="bc-body">Message Body *</Label>
            <Textarea
              id="bc-body"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your curatorial invitation, opening dates, venue details, or new artwork release note..."
              className="min-h-[140px]"
            />
          </div>

          <div>
            <Label htmlFor="bc-url">Featured Exhibition or Artwork URL (Optional)</Label>
            <Input
              id="bc-url"
              type="url"
              value={featuredUrl}
              onChange={(e) => setFeaturedUrl(e.target.value)}
              placeholder="https://ossp.co.za/exhibitions"
            />
          </div>

          <Button type="submit" disabled={sending} className="w-full" size="lg">
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Dispatching Broadcast...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send to All Active Subscribers ({activeSubscribers.length})
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Subscriber Directory */}
      <div className="lg:col-span-6 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-[#111111]">
              Subscribers ({activeSubscribers.length} active)
            </h2>
            <p className="text-xs text-[#737373]">
              Total records: {subscribers.length} · Unsubscribed:{' '}
              {subscribers.length - activeSubscribers.length}
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#737373]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscribers by email, name, or source..."
            className="pl-10"
          />
        </div>

        <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white max-h-[500px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#737373]">No matching subscribers.</div>
          ) : (
            filtered.map((sub) => (
              <div key={sub.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[#111111] truncate">{sub.email}</span>
                    <Badge variant={sub.is_subscribed ? 'available' : 'sold'}>
                      {sub.is_subscribed ? 'Active' : 'Unsubscribed'}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#737373] mt-0.5">
                    {sub.full_name || 'No name'} · Source: {sub.source} ·{' '}
                    {new Date(sub.subscribed_at).toLocaleDateString('en-ZA')}
                  </p>
                </div>

                <Link
                  to={`/unsubscribe?token=${sub.unsubscribe_token}`}
                  className="text-[11px] text-[#737373] underline hover:text-[#111111] shrink-0"
                >
                  Opt-out link
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
