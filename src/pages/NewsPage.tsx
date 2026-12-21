import { useEffect, useMemo, useState } from 'react';
import { Calendar, ExternalLink, MapPin, ZoomIn } from 'lucide-react';
import { fetchNewsPosts } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { NewsCategory, NewsPost } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal } from '@/components/ui/Reveal';
import { PosterLightbox } from '@/components/ui/PosterLightbox';

type CategoryTab = 'all' | NewsCategory;

const FILTER_TABS: { id: CategoryTab; label: string }[] = [
  { id: 'all', label: 'All News & Opportunities' },
  { id: 'open_call', label: 'Open Calls for Artists' },
  { id: 'job_opportunity', label: 'Job Opportunities' },
  { id: 'studio_news', label: 'Studio News' },
];

function categoryLabel(cat: NewsCategory): string {
  if (cat === 'open_call') return 'Open Call for Artists';
  if (cat === 'job_opportunity') return 'Job Opportunity';
  return 'Studio News';
}

export function NewsPage() {
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<CategoryTab>('all');
  const [selected, setSelected] = useState<NewsPost | null>(null);
  const [activeSlide, setActiveSlide] = useState<'cover' | 'details'>('cover');

  useEffect(() => {
    let active = true;
    fetchNewsPosts(false)
      .then((data) => {
        if (!active) return;
        const normalized = data.map((p) => ({
          ...p,
          title: (p.title || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          summary: (p.summary || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
          details: (p.details || '').replace(/umphakathi/gi, 'UMPHAKATHI'),
        }));
        setPosts(normalized);
      })
      .catch(() => {
        if (active) setPosts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return posts;
    return posts.filter((p) => p.category === filter);
  }, [posts, filter]);

  function openPost(post: NewsPost, slide: 'cover' | 'details' = 'cover') {
    setSelected(post);
    setActiveSlide(slide);
  }

  return (
    <div className="bg-[#FAFAFA]">
      {/* Page Header */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-8 space-y-6">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">News</h1>
            <p className="text-[15px] leading-relaxed text-[#525252]">
              Open calls for visual artists, studio job opportunities, and programme announcements
              from Ofentse Seshabela Studio and Projects. Click any poster to expand and zoom.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter news by category"
            className="flex flex-wrap gap-2 border-t border-[#E5E5E5] pt-6"
          >
            {FILTER_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? posts.length
                  : posts.filter((p) => p.category === tab.id).length;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    'px-4 py-2 text-xs font-medium transition-colors border',
                    filter === tab.id
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#111111] hover:text-[#111111]'
                  )}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Poster Gallery */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        {loading ? (
          <div className="grid gap-8 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[520px] w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white p-14 text-center space-y-2">
            <h2 className="font-serif text-2xl text-[#111111]">
              No announcements listed in this category
            </h2>
            <p className="text-sm text-[#525252]">
              Subscribe to our Newsletter below to be notified as new open calls and opportunities
              are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {filtered.map((post, idx) => (
              <Reveal key={post.id} delayMs={(idx % 2) * 80}>
                <article className="group border border-[#E5E5E5] bg-white flex h-full flex-col transition-colors duration-300 hover:border-[#111111]">
                  {/* Dual-Poster Preview Strip */}
                  <div className="grid grid-cols-2 gap-px bg-[#E5E5E5] border-b border-[#E5E5E5]">
                    <button
                      type="button"
                      onClick={() => openPost(post, 'cover')}
                      data-cursor="Zoom"
                      className={cn(
                        'group/img relative aspect-[4/5] w-full overflow-hidden bg-[#B5B5B5] text-left',
                        !post.secondary_poster_url && 'col-span-2 aspect-[4/4]'
                      )}
                      aria-label={`View cover poster for ${post.title}`}
                    >
                      <img
                        src={post.poster_url}
                        alt={`${post.title} — Cover poster`}
                        loading="lazy"
                        className="h-full w-full object-contain bg-[#B5B5B5] transition-transform duration-700 ease-out group-hover/img:scale-[1.03]"
                      />
                      <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center bg-[#111111]/85 text-white opacity-0 transition-opacity duration-300 group-hover/img:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    {post.secondary_poster_url && (
                      <button
                        type="button"
                        onClick={() => openPost(post, 'details')}
                        data-cursor="Zoom"
                        className="group/img relative aspect-[4/5] w-full overflow-hidden bg-[#B5B5B5] text-left"
                        aria-label={`View requirements poster for ${post.title}`}
                      >
                        <img
                          src={post.secondary_poster_url}
                          alt={`${post.title} — Full requirements poster`}
                          loading="lazy"
                          className="h-full w-full object-contain bg-[#B5B5B5] transition-transform duration-700 ease-out group-hover/img:scale-[1.03]"
                        />
                        <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center bg-[#111111]/85 text-white opacity-0 transition-opacity duration-300 group-hover/img:opacity-100">
                          <ZoomIn className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Editorial Details & Application Link */}
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={post.category === 'open_call' ? 'default' : 'outline'}>
                          {categoryLabel(post.category)}
                        </Badge>
                        {post.deadline_label && (
                          <span className="text-xs text-[#737373]">
                            Closes: {post.deadline_label}
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-2xl sm:text-3xl text-[#111111] leading-snug transition-transform duration-300 group-hover:translate-x-1">
                        {post.title}
                      </h2>

                      <p className="text-sm leading-relaxed text-[#525252]">{post.summary}</p>

                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs text-[#525252]">
                        {post.opens_label && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#111111]" />
                            Opens {post.opens_label}
                          </span>
                        )}
                        {post.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#111111]" />
                            {post.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-[#E5E5E5] pt-5">
                      {post.application_url && (
                        <Button asChild>
                          <a href={post.application_url} target="_blank" rel="noreferrer">
                            Apply Now
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          openPost(post, post.secondary_poster_url ? 'details' : 'cover')
                        }
                      >
                        View Full Poster
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Full-Screen Interactive Lightbox with Zoom & Close Controls */}
      <PosterLightbox
        open={Boolean(selected)}
        src={
          selected
            ? activeSlide === 'details' && selected.secondary_poster_url
              ? selected.secondary_poster_url
              : selected.poster_url
            : ''
        }
        alt={selected?.title || ''}
        title={selected?.title}
        subtitle={
          selected
            ? [
                categoryLabel(selected.category),
                selected.opens_label ? `Opens ${selected.opens_label}` : '',
                selected.deadline_label ? `Closes ${selected.deadline_label}` : '',
                selected.location,
              ]
                .filter(Boolean)
                .join(' · ')
            : ''
        }
        onClose={() => setSelected(null)}
        onPrev={
          selected?.secondary_poster_url
            ? () => setActiveSlide((s) => (s === 'cover' ? 'details' : 'cover'))
            : undefined
        }
        onNext={
          selected?.secondary_poster_url
            ? () => setActiveSlide((s) => (s === 'cover' ? 'details' : 'cover'))
            : undefined
        }
        tabs={
          selected?.secondary_poster_url ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSlide('cover')}
                className={cn(
                  'px-4 py-1.5 text-xs font-medium border transition-colors',
                  activeSlide === 'cover'
                    ? 'border-white bg-white text-[#111111]'
                    : 'border-white/25 text-white/75 hover:border-white hover:text-white'
                )}
              >
                Poster Cover
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide('details')}
                className={cn(
                  'px-4 py-1.5 text-xs font-medium border transition-colors',
                  activeSlide === 'details'
                    ? 'border-white bg-white text-[#111111]'
                    : 'border-white/25 text-white/75 hover:border-white hover:text-white'
                )}
              >
                Full Requirements &amp; Details
              </button>
            </div>
          ) : undefined
        }
        footer={
          selected ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-white/75 max-w-2xl line-clamp-2">{selected.summary}</p>
              {selected.application_url && (
                <a
                  href={selected.application_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 bg-white px-5 text-xs font-medium text-[#111111] transition-opacity hover:opacity-90"
                >
                  <span>Open Application Form</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
