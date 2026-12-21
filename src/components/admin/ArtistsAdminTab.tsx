import React, { useState } from 'react';
import { FileDown, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { createArtist, deleteArtist, updateArtist, uploadStorageFile } from '@/lib/api';
import type { Artist, ArtistSection } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface Props {
  artists: Artist[];
  onRefresh: () => Promise<void>;
}

export function ArtistsAdminTab({ artists, onRefresh }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Visual Artist');
  const [section, setSection] = useState<ArtistSection>('artist');
  const [disciplines, setDisciplines] = useState('');
  const [bio, setBio] = useState('');
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPdfId, setUploadingPdfId] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      let portraitUrl = '/assets/artworks/asina-mali-supermarket.jpg';
      if (portraitFile) {
        portraitUrl = await uploadStorageFile('studio-media', portraitFile, 'artists');
      }

      let cataloguePdfUrl = '';
      if (pdfFile) {
        cataloguePdfUrl = await uploadStorageFile('studio-media', pdfFile, 'artist-catalogues');
      }

      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      await createArtist({
        slug,
        name: name.trim(),
        role: role.trim(),
        section,
        disciplines: disciplines
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        bio: bio.trim(),
        portrait_url: portraitUrl,
        catalogue_pdf_url: cataloguePdfUrl,
        works_urls: [],
        featured: false,
        sort_order: artists.length + 1,
      });

      toast.success(`"${name}" added under ${section}s.`);
      setName('');
      setRole('Visual Artist');
      setDisciplines('');
      setBio('');
      setPortraitFile(null);
      setPdfFile(null);
      setShowAdd(false);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not add profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handlePdfUploadForExisting(artist: Artist, file: File) {
    setUploadingPdfId(artist.id);
    try {
      const pdfUrl = await uploadStorageFile('studio-media', file, 'artist-catalogues');
      await updateArtist(artist.id, { catalogue_pdf_url: pdfUrl });
      toast.success(`Uploaded PDF catalogue for ${artist.name}.`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not upload PDF catalogue.');
    } finally {
      setUploadingPdfId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#111111]">
            Artists, Curators &amp; Facilitators ({artists.length})
          </h2>
          <p className="text-xs text-[#737373]">
            Manage artist profiles, directory sections, and downloadable PDF artist catalogues.
          </p>
        </div>
        <Button onClick={() => setShowAdd((prev) => !prev)}>
          <Plus className="h-4 w-4" />
          {showAdd ? 'Close Form' : 'Add Profile'}
        </Button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="border border-[#111111] bg-white p-6 space-y-4">
          <h3 className="font-serif text-xl text-[#111111]">New Artist / Curator / Facilitator</h3>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="art-name">Full Name *</Label>
              <Input
                id="art-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amanda Botha"
              />
            </div>
            <div>
              <Label htmlFor="art-section">Directory Folder *</Label>
              <select
                id="art-section"
                value={section}
                onChange={(e) => setSection(e.target.value as ArtistSection)}
                className="flex h-11 w-full border border-[#E5E5E5] bg-white px-3 text-sm"
              >
                <option value="artist">Artists</option>
                <option value="curator">Curators</option>
                <option value="facilitator">Facilitators</option>
              </select>
            </div>
            <div>
              <Label htmlFor="art-role">Role / Subtitle *</Label>
              <Input
                id="art-role"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Visual Artist"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="art-disc">Disciplines (comma-separated)</Label>
            <Input
              id="art-disc"
              value={disciplines}
              onChange={(e) => setDisciplines(e.target.value)}
              placeholder="Painting, Mixed Media, Printmaking"
            />
          </div>

          <div>
            <Label htmlFor="art-bio">Biography *</Label>
            <Textarea
              id="art-bio"
              required
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="min-h-[90px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="art-portrait">Portrait / Poster Image (studio-media)</Label>
              <label
                htmlFor="art-portrait"
                className="flex cursor-pointer items-center gap-2 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-3.5 py-3 text-xs hover:border-[#111111]"
              >
                <Upload className="h-4 w-4 text-[#525252]" />
                <span className="truncate">
                  {portraitFile ? portraitFile.name : 'Select portrait or poster image'}
                </span>
                <input
                  id="art-portrait"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => setPortraitFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div>
              <Label htmlFor="art-pdf">Artist Catalogue PDF (Optional · studio-media)</Label>
              <label
                htmlFor="art-pdf"
                className="flex cursor-pointer items-center gap-2 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-3.5 py-3 text-xs hover:border-[#111111]"
              >
                <FileDown className="h-4 w-4 text-[#525252]" />
                <span className="truncate">
                  {pdfFile ? pdfFile.name : 'Upload Artist Catalogue (.pdf)'}
                </span>
                <input
                  id="art-pdf"
                  type="file"
                  accept=".pdf,application/pdf"
                  className="sr-only"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="subtle" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Profile'}
            </Button>
          </div>
        </form>
      )}

      {artists.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-white p-8 text-center text-sm text-[#737373]">
          No custom profiles added in Supabase yet. Click <strong>Add Profile</strong> above to add
          an Artist, Curator, or Facilitator.
        </div>
      ) : (
      <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white">
        {artists.map((artist) => (
          <div
            key={artist.id}
            className="p-4 sm:p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={artist.portrait_url}
                alt={artist.name}
                className="h-16 w-16 shrink-0 border border-[#E5E5E5] object-cover object-top"
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif text-xl text-[#111111] truncate">{artist.name}</h4>
                  <Badge variant="muted" className="capitalize">
                    {artist.section || 'artist'}
                  </Badge>
                  {artist.catalogue_pdf_url && (
                    <Badge variant="available">PDF Catalogue Linked</Badge>
                  )}
                </div>
                <p className="text-xs text-[#737373] truncate">{artist.role}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[#E5E5E5] bg-white px-3 text-xs text-[#111111] transition-colors hover:border-[#111111]">
                {uploadingPdfId === artist.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileDown className="h-3.5 w-3.5" />
                )}
                <span>{artist.catalogue_pdf_url ? 'Replace PDF' : 'Upload PDF Catalogue'}</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handlePdfUploadForExisting(artist, f);
                  }}
                />
              </label>

              <Button
                size="sm"
                variant="subtle"
                onClick={async () => {
                  if (!window.confirm(`Remove "${artist.name}" from directory?`)) return;
                  try {
                    await deleteArtist(artist.id);
                    toast.success('Profile removed.');
                    await onRefresh();
                  } catch (err) {
                    toast.error((err as Error).message || 'Could not delete profile.');
                  }
                }}
                className="text-[#991B1B]"
                aria-label="Delete profile"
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
