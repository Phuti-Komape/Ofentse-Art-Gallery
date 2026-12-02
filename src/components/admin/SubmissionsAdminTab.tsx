import React, { useState } from 'react';
import { Check, Loader2, MapPin, Plus, Upload } from 'lucide-react';
import { toast } from 'sonner';
import {
  approveAndPublishSubmission,
  submitArtistWork,
  updateSubmissionStatus,
  uploadStorageFile,
} from '@/lib/api';
import { formatZar } from '@/lib/utils';
import type { ArtistSubmission } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface Props {
  submissions: ArtistSubmission[];
  onRefresh: () => Promise<void>;
}

export function SubmissionsAdminTab({ submissions, onRefresh }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showPhysicalForm, setShowPhysicalForm] = useState(false);

  // Manual Physical Drop-Off logging state
  const [artistName, setArtistName] = useState('');
  const [artistEmail, setArtistEmail] = useState('');
  const [artistPhone, setArtistPhone] = useState('');
  const [artworkTitle, setArtworkTitle] = useState('');
  const [mediumDimensions, setMediumDimensions] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [description, setDescription] = useState('');
  const [dropoffNotes, setDropoffNotes] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [savingPhysical, setSavingPhysical] = useState(false);

  async function handleApprovePublish(sub: ArtistSubmission) {
    setBusyId(sub.id);
    try {
      await approveAndPublishSubmission(sub, 'artwork');
      toast.success(`"${sub.artwork_title}" approved, published to catalogue, and artist notified.`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not publish submission.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDecline(sub: ArtistSubmission) {
    setBusyId(sub.id);
    try {
      await updateSubmissionStatus(sub.id, 'declined');
      toast.success(`Submission "${sub.artwork_title}" marked as declined.`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not update status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleLogPhysical(e: React.FormEvent) {
    e.preventDefault();
    setSavingPhysical(true);
    try {
      let fileUrl = '/assets/artworks/asina-mali-supermarket.jpg';
      if (photoFile) {
        fileUrl = await uploadStorageFile('studio-media', photoFile, 'physical-intake');
      }

      const logged = await submitArtistWork({
        artist_name: artistName,
        artist_email: artistEmail,
        artist_phone: artistPhone,
        artwork_title: artworkTitle,
        medium_dimensions: mediumDimensions,
        proposed_price_zar: Number(proposedPrice || 0),
        description,
        submission_method: 'physical',
        artwork_file_url: fileUrl,
        preferred_dropoff_date: new Date().toISOString().slice(0, 10),
        dropoff_notes: dropoffNotes || 'Logged in person at 101 Plein Street, Cape Town',
      });

      if (publishImmediately) {
        await approveAndPublishSubmission(logged, 'artwork');
        toast.success(`Physical work "${artworkTitle}" logged and published to the shop.`);
      } else {
        toast.success(`Physical work "${artworkTitle}" logged for studio review.`);
      }

      setArtistName('');
      setArtistEmail('');
      setArtistPhone('');
      setArtworkTitle('');
      setMediumDimensions('');
      setProposedPrice('');
      setDescription('');
      setDropoffNotes('');
      setPhotoFile(null);
      setShowPhysicalForm(false);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not log physical submission.');
    } finally {
      setSavingPhysical(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#111111]">
            Artist Submissions ({submissions.length})
          </h2>
          <p className="text-xs text-[#737373]">
            Review incoming digital uploads and physical studio drop-offs. Promote approved works to
            the public catalogue in one click.
          </p>
        </div>
        <Button onClick={() => setShowPhysicalForm((prev) => !prev)}>
          <Plus className="h-4 w-4" />
          {showPhysicalForm ? 'Close Intake Form' : 'Log Physical Submission'}
        </Button>
      </div>

      {/* Physical Studio Intake Form */}
      {showPhysicalForm && (
        <form
          onSubmit={handleLogPhysical}
          className="border border-[#111111] bg-white p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#111111]" />
            <h3 className="font-serif text-xl text-[#111111]">
              Log Physical Studio Submission (101 Plein Street)
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="phys-artist">Artist Full Name *</Label>
              <Input
                id="phys-artist"
                required
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="phys-email">Artist Email *</Label>
              <Input
                id="phys-email"
                type="email"
                required
                value={artistEmail}
                onChange={(e) => setArtistEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="phys-phone">Artist Phone *</Label>
              <Input
                id="phys-phone"
                required
                value={artistPhone}
                onChange={(e) => setArtistPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="phys-title">Artwork Title *</Label>
              <Input
                id="phys-title"
                required
                value={artworkTitle}
                onChange={(e) => setArtworkTitle(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="phys-med">Medium &amp; Dimensions *</Label>
              <Input
                id="phys-med"
                required
                value={mediumDimensions}
                onChange={(e) => setMediumDimensions(e.target.value)}
                placeholder="Acrylic on canvas · 80 × 60 cm"
              />
            </div>
            <div>
              <Label htmlFor="phys-price">Agreed Price (ZAR) *</Label>
              <Input
                id="phys-price"
                type="number"
                min={0}
                required
                value={proposedPrice}
                onChange={(e) => setProposedPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="phys-desc">Artwork Description *</Label>
              <Textarea
                id="phys-desc"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[80px]"
              />
            </div>
            <div>
              <Label htmlFor="phys-notes">Condition / Intake Notes</Label>
              <Textarea
                id="phys-notes"
                value={dropoffNotes}
                onChange={(e) => setDropoffNotes(e.target.value)}
                placeholder="Framing, provenance, intake receipt notes"
                className="min-h-[80px]"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="phys-photo">Attach Phone / Studio Photo</Label>
            <label
              htmlFor="phys-photo"
              className="flex cursor-pointer items-center gap-3 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-4 py-3 text-sm hover:border-[#111111]"
            >
              <Upload className="h-4 w-4 text-[#525252]" />
              <span>{photoFile ? photoFile.name : 'Capture or select artwork photograph'}</span>
              <input
                id="phys-photo"
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={publishImmediately}
              onChange={(e) => setPublishImmediately(e.target.checked)}
              className="h-4 w-4 accent-[#111111]"
            />
            <span>Publish directly to the /artwork shop as Available</span>
          </label>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="subtle" onClick={() => setShowPhysicalForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingPhysical}>
              {savingPhysical ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : publishImmediately ? (
                'Log & Publish to Catalogue'
              ) : (
                'Log Physical Submission'
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Submissions List */}
      {submissions.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#737373]">
          No artist submissions received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="border border-[#E5E5E5] bg-white p-5 sm:p-6 grid gap-6 md:grid-cols-12"
            >
              <div className="md:col-span-3">
                {sub.artwork_file_url ? (
                  <div className="aspect-[4/3] w-full border border-[#E5E5E5] bg-[#FAFAFA] p-2">
                    <img
                      src={sub.artwork_file_url}
                      alt={sub.artwork_title}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full border border-dashed border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-center text-xs text-[#737373]">
                    Physical drop-off (no photo yet)
                  </div>
                )}
              </div>

              <div className="md:col-span-6 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={sub.review_status === 'published' ? 'default' : 'outline'}>
                    {sub.review_status}
                  </Badge>
                  <Badge variant="muted">
                    {sub.submission_method === 'digital' ? 'Digital Upload' : 'Physical Drop-Off'}
                  </Badge>
                  <span className="text-xs text-[#737373]">
                    {new Date(sub.created_at).toLocaleDateString('en-ZA')}
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-[#111111]">{sub.artwork_title}</h3>
                <p className="text-xs text-[#525252]">
                  <strong>{sub.artist_name}</strong> · {sub.artist_email} · {sub.artist_phone}
                </p>
                <p className="text-xs text-[#737373]">
                  {sub.medium_dimensions} · Proposed:{' '}
                  <strong className="text-[#111111]">{formatZar(sub.proposed_price_zar)}</strong>
                </p>
                <p className="text-sm text-[#404040] leading-relaxed">{sub.description}</p>
                {sub.submission_method === 'physical' &&
                  (sub.preferred_dropoff_date || sub.dropoff_notes) && (
                    <p className="text-xs text-[#525252] border-l-2 border-[#111111] pl-3">
                      Drop-off: {sub.preferred_dropoff_date || 'TBC'} — {sub.dropoff_notes}
                    </p>
                  )}
              </div>

              <div className="md:col-span-3 flex flex-col justify-between gap-2">
                {sub.review_status === 'published' ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111]">
                    <Check className="h-4 w-4" />
                    <span>Live in /artwork Catalogue</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      size="sm"
                      disabled={busyId === sub.id}
                      onClick={() => handleApprovePublish(sub)}
                    >
                      {busyId === sub.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        'Approve & Publish to Catalogue'
                      )}
                    </Button>
                    {sub.review_status !== 'declined' && (
                      <Button
                        className="w-full"
                        size="sm"
                        variant="subtle"
                        disabled={busyId === sub.id}
                        onClick={() => handleDecline(sub)}
                      >
                        Decline
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
