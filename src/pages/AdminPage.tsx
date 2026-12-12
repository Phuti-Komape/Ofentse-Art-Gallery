import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import {
  fetchArtists,
  fetchArtistSubmissions,
  fetchCatalogueItems,
  fetchExhibitions,
  fetchNewsPosts,
  fetchOrders,
  fetchProjects,
  fetchSubscribers,
  isSupabaseConfigured,
} from '@/lib/api';
import { formatZar } from '@/lib/utils';
import type {
  Artist,
  ArtistSubmission,
  CatalogueItem,
  ChannelSubscriber,
  Exhibition,
  NewsPost,
  Order,
  StudioProject,
} from '@/types/database';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { CatalogueAdminTab } from '@/components/admin/CatalogueAdminTab';
import { SubmissionsAdminTab } from '@/components/admin/SubmissionsAdminTab';
import { ExhibitionsProjectsAdminTab } from '@/components/admin/ExhibitionsProjectsAdminTab';
import { ChannelAdminTab } from '@/components/admin/ChannelAdminTab';
import { OrdersAdminTab } from '@/components/admin/OrdersAdminTab';
import { NewsAdminTab } from '@/components/admin/NewsAdminTab';
import { ArtistsAdminTab } from '@/components/admin/ArtistsAdminTab';

export function AdminPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [catalogue, setCatalogue] = useState<CatalogueItem[]>([]);
  const [submissions, setSubmissions] = useState<ArtistSubmission[]>([]);
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [subscribers, setSubscribers] = useState<ChannelSubscriber[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [newsPosts, setNewsPosts] = useState<NewsPost[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cat, sub, exh, proj, chan, ord, news, art] = await Promise.all([
        fetchCatalogueItems(),
        fetchArtistSubmissions(),
        fetchExhibitions(true),
        fetchProjects(true),
        fetchSubscribers(),
        fetchOrders(),
        fetchNewsPosts(true, true),
        fetchArtists(true),
      ]);
      setCatalogue(cat);
      setSubmissions(sub);
      setExhibitions(exh);
      setProjects(proj);
      setSubscribers(chan);
      setOrders(ord);
      setNewsPosts(news);
      setArtists(art);
    } catch (err) {
      toast.error((err as Error).message || 'Failed to load studio records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSignOut() {
    await signOut();
    toast.success('Signed out.');
    navigate('/login');
  }

  const pendingSubmissions = submissions.filter((s) => s.review_status === 'pending').length;
  const activeSubscribers = subscribers.filter((s) => s.is_subscribed).length;
  const paidSalesTotal = orders
    .filter((o) => o.payment_status === 'paid')
    .reduce((sum, o) => sum + Number(o.amount_zar || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto flex h-[72px] max-w-gallery items-center justify-between px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-4">
            <img
              src="/assets/brand/logo-black.png"
              alt="OSSP Admin"
              className="h-8 w-auto object-contain"
            />
            <span className="hidden sm:inline-block border-l border-[#E5E5E5] pl-4 text-xs text-[#737373]">
              Studio Management Portal · {user?.email}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="subtle" size="sm" onClick={loadAll}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button asChild variant="subtle" size="sm">
              <Link to="/">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Public Site</span>
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-10 space-y-8">
        {!isSupabaseConfigured && (
          <div className="border border-[#E5E5E5] bg-white px-5 py-3.5 text-xs text-[#525252] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#111111]">Local Staging Store Active:</strong> Configure{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code>.env</code> to sync directly with your live Supabase PostgreSQL tables and
              storage buckets.
            </span>
          </div>
        )}

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="border border-[#E5E5E5] bg-white p-5">
            <div className="text-xs text-[#737373]">Catalogue Works</div>
            <div className="mt-1 font-serif text-3xl text-[#111111]">{catalogue.length}</div>
            <div className="mt-1 text-[11px] text-[#737373]">
              {catalogue.filter((c) => c.status === 'available').length} available
            </div>
          </div>

          <div className="border border-[#E5E5E5] bg-white p-5">
            <div className="text-xs text-[#737373]">Pending Submissions</div>
            <div className="mt-1 font-serif text-3xl text-[#111111]">{pendingSubmissions}</div>
            <div className="mt-1 text-[11px] text-[#737373]">
              {submissions.length} total received
            </div>
          </div>

          <div className="border border-[#E5E5E5] bg-white p-5">
            <div className="text-xs text-[#737373]">Active Channel Subscribers</div>
            <div className="mt-1 font-serif text-3xl text-[#111111]">{activeSubscribers}</div>
            <div className="mt-1 text-[11px] text-[#737373]">Ready for broadcast</div>
          </div>

          <div className="border border-[#E5E5E5] bg-white p-5">
            <div className="text-xs text-[#737373]">Confirmed Sales (ZAR)</div>
            <div className="mt-1 font-serif text-3xl text-[#111111]">
              {formatZar(paidSalesTotal)}
            </div>
            <div className="mt-1 text-[11px] text-[#737373]">{orders.length} total orders</div>
          </div>
        </div>

        {/* 5-Tab Admin Workspace */}
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <Tabs defaultValue="catalogue">
            <TabsList>
              <TabsTrigger value="catalogue">1. Catalogue</TabsTrigger>
              <TabsTrigger value="submissions">
                2. Artist Submissions {pendingSubmissions > 0 ? `(${pendingSubmissions})` : ''}
              </TabsTrigger>
              <TabsTrigger value="exhibitions">3. Exhibitions &amp; Projects</TabsTrigger>
              <TabsTrigger value="channel">4. Studio Channel</TabsTrigger>
              <TabsTrigger value="orders">5. Orders &amp; Sales</TabsTrigger>
              <TabsTrigger value="news">6. News ({newsPosts.length})</TabsTrigger>
              <TabsTrigger value="artists">7. Artists ({artists.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="catalogue">
              <CatalogueAdminTab items={catalogue} onRefresh={loadAll} />
            </TabsContent>

            <TabsContent value="submissions">
              <SubmissionsAdminTab submissions={submissions} onRefresh={loadAll} />
            </TabsContent>

            <TabsContent value="exhibitions">
              <ExhibitionsProjectsAdminTab
                exhibitions={exhibitions}
                projects={projects}
                onRefresh={loadAll}
              />
            </TabsContent>

            <TabsContent value="channel">
              <ChannelAdminTab subscribers={subscribers} />
            </TabsContent>

            <TabsContent value="orders">
              <OrdersAdminTab orders={orders} onRefresh={loadAll} />
            </TabsContent>

            <TabsContent value="news">
              <NewsAdminTab posts={newsPosts} onRefresh={loadAll} />
            </TabsContent>

            <TabsContent value="artists">
              <ArtistsAdminTab artists={artists} onRefresh={loadAll} />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
