import React, { useState } from 'react';
import { Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import {
  createExhibition,
  createProject,
  deleteExhibition,
  deleteProject,
  updateExhibition,
  uploadStorageFile,
} from '@/lib/api';
import type { Exhibition, ExhibitionStatus, StudioProject } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface Props {
  exhibitions: Exhibition[];
  projects: StudioProject[];
  onRefresh: () => Promise<void>;
}

export function ExhibitionsProjectsAdminTab({ exhibitions, projects, onRefresh }: Props) {
  const [showAddExh, setShowAddExh] = useState(false);
  const [exhTitle, setExhTitle] = useState('');
  const [exhSubtitle, setExhSubtitle] = useState('');
  const [exhStatus, setExhStatus] = useState<ExhibitionStatus>('upcoming');
  const [exhDate, setExhDate] = useState('');
  const [exhVenue, setExhVenue] = useState('101 Plein Street, Cape Town');
  const [exhCurator, setExhCurator] = useState('');
  const [exhOverview, setExhOverview] = useState('');
  const [exhYoutube, setExhYoutube] = useState('');
  const [exhBannerFile, setExhBannerFile] = useState<File | null>(null);
  const [savingExh, setSavingExh] = useState(false);

  const [showAddProj, setShowAddProj] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projFacilitator, setProjFacilitator] = useState('');
  const [projDiscipline, setProjDiscipline] = useState('');
  const [projDate, setProjDate] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projNotes, setProjNotes] = useState('');
  const [projArchiveUrl, setProjArchiveUrl] = useState('');
  const [projCoverFile, setProjCoverFile] = useState<File | null>(null);
  const [savingProj, setSavingProj] = useState(false);

  async function handleCreateExhibition(e: React.FormEvent) {
    e.preventDefault();
    setSavingExh(true);
    try {
      let bannerUrl = '/assets/artworks/asina-mali-supermarket.jpg';
      if (exhBannerFile) {
        bannerUrl = await uploadStorageFile('studio-media', exhBannerFile, 'exhibitions');
      }
      const slug = exhTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      await createExhibition({
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        title: exhTitle.trim(),
        subtitle: exhSubtitle.trim(),
        status: exhStatus,
        date_label: exhDate.trim(),
        venue: exhVenue.trim(),
        curator: exhCurator.trim(),
        overview: exhOverview.trim(),
        participating_artists: ['Ofentse Seshabela'],
        banner_url: bannerUrl,
        gallery_urls: [bannerUrl],
        youtube_url: exhYoutube.trim(),
        archive_links: [],
      });
      toast.success(`Exhibition "${exhTitle}" saved.`);
      setExhTitle('');
      setExhSubtitle('');
      setExhDate('');
      setExhOverview('');
      setExhYoutube('');
      setExhBannerFile(null);
      setShowAddExh(false);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not create exhibition.');
    } finally {
      setSavingExh(false);
    }
  }

  async function handleCycleExhibitionStatus(exh: Exhibition, next: ExhibitionStatus) {
    try {
      await updateExhibition(exh.id, { status: next });
      toast.success(`"${exh.title}" moved to ${next}.`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Status update failed.');
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setSavingProj(true);
    try {
      let coverUrl = '/assets/archive/playshop-2-cover.jpg';
      if (projCoverFile) {
        coverUrl = await uploadStorageFile('studio-media', projCoverFile, 'projects');
      }
      const slug = projTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      await createProject({
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        programme: 'UMPHAKATHI – Artist Development Programme',
        sequence_number: projects.length + 1,
        title: projTitle.trim(),
        facilitator: projFacilitator.trim(),
        discipline: projDiscipline.trim(),
        date_label: projDate.trim(),
        venue: '101 Plein Street, Cape Town',
        summary: projSummary.trim(),
        facilitator_notes: projNotes.trim() || projSummary.trim(),
        cover_url: coverUrl,
        gallery_urls: [coverUrl],
        archive_url: projArchiveUrl.trim(),
      });
      toast.success(`Project "${projTitle}" added.`);
      setProjTitle('');
      setProjFacilitator('');
      setProjDiscipline('');
      setProjDate('');
      setProjSummary('');
      setProjNotes('');
      setProjArchiveUrl('');
      setProjCoverFile(null);
      setShowAddProj(false);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not add project.');
    } finally {
      setSavingProj(false);
    }
  }

  return (
    <div className="space-y-12">
      {/* EXHIBITIONS MANAGER */}
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#111111]">
              Exhibitions ({exhibitions.length})
            </h2>
            <p className="text-xs text-[#737373]">
              Manage Current, Upcoming, and Past exhibitions, installation banners, and YouTube
              documentaries.
            </p>
          </div>
          <Button onClick={() => setShowAddExh((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            {showAddExh ? 'Close Form' : 'New Exhibition'}
          </Button>
        </div>

        {showAddExh && (
          <form
            onSubmit={handleCreateExhibition}
            className="border border-[#111111] bg-white p-6 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="exh-title">Exhibition Title *</Label>
                <Input
                  id="exh-title"
                  required
                  value={exhTitle}
                  onChange={(e) => setExhTitle(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="exh-sub">Subtitle</Label>
                <Input
                  id="exh-sub"
                  value={exhSubtitle}
                  onChange={(e) => setExhSubtitle(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="exh-status">Timeline Status *</Label>
                <select
                  id="exh-status"
                  value={exhStatus}
                  onChange={(e) => setExhStatus(e.target.value as ExhibitionStatus)}
                  className="flex h-11 w-full border border-[#E5E5E5] bg-white px-3 text-sm"
                >
                  <option value="current">Current</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="exh-date">Dates / Season *</Label>
                <Input
                  id="exh-date"
                  required
                  value={exhDate}
                  onChange={(e) => setExhDate(e.target.value)}
                  placeholder="e.g. 15 May – 30 June 2026"
                />
              </div>
              <div>
                <Label htmlFor="exh-venue">Venue *</Label>
                <Input
                  id="exh-venue"
                  required
                  value={exhVenue}
                  onChange={(e) => setExhVenue(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="exh-curator">Curator</Label>
                <Input
                  id="exh-curator"
                  value={exhCurator}
                  onChange={(e) => setExhCurator(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="exh-overview">Curatorial Overview *</Label>
              <Textarea
                id="exh-overview"
                required
                value={exhOverview}
                onChange={(e) => setExhOverview(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="exh-yt">YouTube Documentary Link (Optional)</Label>
                <Input
                  id="exh-yt"
                  value={exhYoutube}
                  onChange={(e) => setExhYoutube(e.target.value)}
                  placeholder="https://youtu.be/..."
                />
              </div>
              <div>
                <Label htmlFor="exh-banner">Banner Image (studio-media)</Label>
                <label
                  htmlFor="exh-banner"
                  className="flex h-11 cursor-pointer items-center gap-2 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-3 text-xs hover:border-[#111111]"
                >
                  <Upload className="h-4 w-4 text-[#525252]" />
                  <span className="truncate">
                    {exhBannerFile ? exhBannerFile.name : 'Upload banner photo'}
                  </span>
                  <input
                    id="exh-banner"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setExhBannerFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="subtle" onClick={() => setShowAddExh(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingExh}>
                {savingExh ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Exhibition'}
              </Button>
            </div>
          </form>
        )}

        {exhibitions.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white p-8 text-center text-sm text-[#737373]">
            No custom exhibitions added in Supabase yet. Click <strong>New Exhibition</strong> above
            to publish one.
          </div>
        ) : (
        <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white">
          {exhibitions.map((exh) => (
            <div
              key={exh.id}
              className="p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={exh.banner_url}
                  alt={exh.title}
                  className="h-16 w-24 shrink-0 border border-[#E5E5E5] object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-serif text-xl text-[#111111] truncate">{exh.title}</h4>
                    <Badge variant={exh.status === 'current' ? 'default' : 'outline'}>
                      {exh.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#737373] truncate">
                    {exh.date_label} · {exh.venue}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label={`Change status for ${exh.title}`}
                  value={exh.status}
                  onChange={(e) =>
                    handleCycleExhibitionStatus(exh, e.target.value as ExhibitionStatus)
                  }
                  className="h-9 border border-[#E5E5E5] bg-white px-2.5 text-xs"
                >
                  <option value="current">Current</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
                <Button
                  size="sm"
                  variant="subtle"
                  onClick={async () => {
                    if (!window.confirm(`Delete exhibition "${exh.title}"?`)) return;
                    try {
                      await deleteExhibition(exh.id);
                      toast.success('Exhibition removed.');
                      await onRefresh();
                    } catch (err) {
                      toast.error((err as Error).message || 'Could not delete exhibition.');
                    }
                  }}
                  className="text-[#991B1B]"
                  aria-label="Delete exhibition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* PROJECTS & PLAYSHOPS MANAGER */}
      <div className="space-y-5 border-t border-[#E5E5E5] pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#111111]">
              Projects &amp; Playshops ({projects.length})
            </h2>
            <p className="text-xs text-[#737373]">
              Manage UMPHAKATHI workshops, playshop notes, and archival links.
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowAddProj((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            {showAddProj ? 'Close Form' : 'Add Playshop / Project'}
          </Button>
        </div>

        {showAddProj && (
          <form
            onSubmit={handleCreateProject}
            className="border border-[#111111] bg-white p-6 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="proj-title">Playshop / Project Title *</Label>
                <Input
                  id="proj-title"
                  required
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Playshop 8: Sculpture & Clay"
                />
              </div>
              <div>
                <Label htmlFor="proj-fac">Facilitator *</Label>
                <Input
                  id="proj-fac"
                  required
                  value={projFacilitator}
                  onChange={(e) => setProjFacilitator(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="proj-disc">Discipline *</Label>
                <Input
                  id="proj-disc"
                  required
                  value={projDiscipline}
                  onChange={(e) => setProjDiscipline(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="proj-date">Date *</Label>
                <Input
                  id="proj-date"
                  required
                  value={projDate}
                  onChange={(e) => setProjDate(e.target.value)}
                  placeholder="Saturday, 15 March 2025"
                />
              </div>
              <div>
                <Label htmlFor="proj-arch">External Archive Link (Instagram/YouTube)</Label>
                <Input
                  id="proj-arch"
                  value={projArchiveUrl}
                  onChange={(e) => setProjArchiveUrl(e.target.value)}
                  placeholder="https://www.instagram.com/p/..."
                />
              </div>
            </div>
            <div>
              <Label htmlFor="proj-sum">Summary &amp; Facilitator Notes *</Label>
              <Textarea
                id="proj-sum"
                required
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="proj-notes">Extended Facilitator Notes (Optional)</Label>
              <Textarea
                id="proj-notes"
                value={projNotes}
                onChange={(e) => setProjNotes(e.target.value)}
                className="min-h-[70px]"
              />
            </div>
            <div>
              <Label htmlFor="proj-cover">Cover Photo (studio-media)</Label>
              <Input
                id="proj-cover"
                type="file"
                accept="image/*"
                onChange={(e) => setProjCoverFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="subtle" onClick={() => setShowAddProj(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingProj}>
                {savingProj ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Project'}
              </Button>
            </div>
          </form>
        )}

        {projects.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white p-8 text-center text-sm text-[#737373]">
            No custom projects added in Supabase yet. Click <strong>Add Playshop / Project</strong>{' '}
            above to publish one.
          </div>
        ) : (
        <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={proj.cover_url}
                  alt={proj.title}
                  className="h-14 w-20 shrink-0 border border-[#E5E5E5] object-cover"
                />
                <div className="min-w-0">
                  <h4 className="font-serif text-lg text-[#111111] truncate">{proj.title}</h4>
                  <p className="text-xs text-[#737373] truncate">
                    {proj.facilitator} · {proj.date_label}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="subtle"
                onClick={async () => {
                  if (!window.confirm(`Delete "${proj.title}"?`)) return;
                  try {
                    await deleteProject(proj.id);
                    toast.success('Project removed.');
                    await onRefresh();
                  } catch (err) {
                    toast.error((err as Error).message || 'Could not delete project.');
                  }
                }}
                className="text-[#991B1B]"
                aria-label="Delete project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
