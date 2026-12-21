import React, { useState } from 'react';
import { ExternalLink, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { createNewsPost, deleteNewsPost, updateNewsPost, uploadStorageFile } from '@/lib/api';
import type { NewsCategory, NewsPost } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface Props {
  posts: NewsPost[];
  onRefresh: () => Promise<void>;
}

export function NewsAdminTab({ posts, onRefresh }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('open_call');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [opensLabel, setOpensLabel] = useState('');
  const [deadlineLabel, setDeadlineLabel] = useState('');
  const [location, setLocation] = useState('Cape Town');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [detailsFile, setDetailsFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!coverFile) {
      toast.error('Please upload a primary poster image.');
      return;
    }
    setSaving(true);
    try {
      const posterUrl = await uploadStorageFile('studio-media', coverFile, 'news-posters');
      let secondaryUrl = '';
      if (detailsFile) {
        secondaryUrl = await uploadStorageFile('studio-media', detailsFile, 'news-posters');
      }

      await createNewsPost({
        title: title.trim(),
        category,
        summary: summary.trim(),
        details: details.trim(),
        poster_url: posterUrl,
        secondary_poster_url: secondaryUrl,
        application_url: applicationUrl.trim(),
        opens_label: opensLabel.trim(),
        deadline_label: deadlineLabel.trim(),
        location: location.trim() || 'Cape Town',
        published: true,
        sort_order: posts.length + 1,
      });

      toast.success(`"${title}" published to /news.`);
      setTitle('');
      setSummary('');
      setDetails('');
      setApplicationUrl('');
      setOpensLabel('');
      setDeadlineLabel('');
      setCoverFile(null);
      setDetailsFile(null);
      setShowAdd(false);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not publish news poster.');
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublished(post: NewsPost) {
    try {
      await updateNewsPost(post.id, { published: !post.published });
      toast.success(
        post.published ? `"${post.title}" hidden from /news.` : `"${post.title}" published to /news.`
      );
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not update status.');
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#111111]">
            News, Open Calls &amp; Job Posters ({posts.length})
          </h2>
          <p className="text-xs text-[#737373]">
            Upload Open Call flyers, Job Opportunity posters, and application links displayed on
            /news.
          </p>
        </div>
        <Button onClick={() => setShowAdd((prev) => !prev)}>
          <Plus className="h-4 w-4" />
          {showAdd ? 'Close Form' : 'Upload News Poster'}
        </Button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="border border-[#111111] bg-white p-6 space-y-5">
          <h3 className="font-serif text-xl text-[#111111]">New Open Call / Job Opportunity</h3>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Label htmlFor="news-title">Headline / Role Title *</Label>
              <Input
                id="news-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. UMPHAKATHI — Call for Visual Artists"
              />
            </div>
            <div>
              <Label htmlFor="news-cat">Category *</Label>
              <select
                id="news-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsCategory)}
                className="flex h-11 w-full border border-[#E5E5E5] bg-white px-3 text-sm"
              >
                <option value="open_call">Open Call for Artists</option>
                <option value="job_opportunity">Job Opportunity</option>
                <option value="studio_news">Studio News</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="news-opens">Applications Open</Label>
              <Input
                id="news-opens"
                value={opensLabel}
                onChange={(e) => setOpensLabel(e.target.value)}
                placeholder="1 December 2026"
              />
            </div>
            <div>
              <Label htmlFor="news-deadline">Closing / Deadline</Label>
              <Input
                id="news-deadline"
                value={deadlineLabel}
                onChange={(e) => setDeadlineLabel(e.target.value)}
                placeholder="5 January 2027"
              />
            </div>
            <div>
              <Label htmlFor="news-loc">Location</Label>
              <Input
                id="news-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="news-url">Application Form Link (Optional)</Label>
            <Input
              id="news-url"
              type="url"
              value={applicationUrl}
              onChange={(e) => setApplicationUrl(e.target.value)}
              placeholder="https://forms.gle/..."
            />
          </div>

          <div>
            <Label htmlFor="news-summary">Summary *</Label>
            <Textarea
              id="news-summary"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label htmlFor="news-details">Full Details (Optional)</Label>
            <Textarea
              id="news-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="news-cover">Cover Poster Image * (studio-media)</Label>
              <label
                htmlFor="news-cover"
                className="flex cursor-pointer items-center gap-2 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-3.5 py-3 text-xs hover:border-[#111111]"
              >
                <Upload className="h-4 w-4 text-[#525252]" />
                <span className="truncate">
                  {coverFile ? coverFile.name : 'Select primary poster image'}
                </span>
                <input
                  id="news-cover"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div>
              <Label htmlFor="news-second">Details / Requirements Poster (Optional)</Label>
              <label
                htmlFor="news-second"
                className="flex cursor-pointer items-center gap-2 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-3.5 py-3 text-xs hover:border-[#111111]"
              >
                <Upload className="h-4 w-4 text-[#525252]" />
                <span className="truncate">
                  {detailsFile ? detailsFile.name : 'Select second poster slide (optional)'}
                </span>
                <input
                  id="news-second"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => setDetailsFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="subtle" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Publish to News'}
            </Button>
          </div>
        </form>
      )}

      {/* Existing News Posters */}
      {posts.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-white p-8 text-center text-sm text-[#737373]">
          No custom news posters published in Supabase yet. Click{' '}
          <strong>Upload News Poster</strong> above to add an Open Call or Job flyer.
        </div>
      ) : (
      <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white">
        {posts.map((post) => (
          <div
            key={post.id}
            className="p-4 sm:p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={post.poster_url}
                alt={post.title}
                className="h-20 w-16 shrink-0 border border-[#E5E5E5] object-cover bg-[#B5B5B5]"
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif text-xl text-[#111111] truncate">{post.title}</h4>
                  <Badge variant={post.published ? 'available' : 'sold'}>
                    {post.published ? 'Live' : 'Hidden'}
                  </Badge>
                  <Badge variant="muted" className="capitalize">
                    {(post.category || 'studio_news').replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-xs text-[#737373]">
                  {post.opens_label ? `Opens ${post.opens_label}` : ''}{' '}
                  {post.deadline_label ? `· Closes ${post.deadline_label}` : ''}
                </p>
                {post.application_url && (
                  <a
                    href={post.application_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#111111] underline"
                  >
                    Application Form
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="subtle" onClick={() => handleTogglePublished(post)}>
                {post.published ? 'Hide' : 'Publish'}
              </Button>
              <Button
                size="sm"
                variant="subtle"
                onClick={async () => {
                  if (!window.confirm(`Delete "${post.title}" from News?`)) return;
                  try {
                    await deleteNewsPost(post.id);
                    toast.success('News poster deleted.');
                    await onRefresh();
                  } catch (err) {
                    toast.error((err as Error).message || 'Could not delete news poster.');
                  }
                }}
                className="text-[#991B1B]"
                aria-label="Delete news poster"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
