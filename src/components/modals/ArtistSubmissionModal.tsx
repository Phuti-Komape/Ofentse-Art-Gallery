import React, { useState } from 'react';
import { Check, Loader2, MapPin, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { submitArtistWork, uploadStorageFile } from '@/lib/api';
import type { SubmissionMethod } from '@/types/database';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface ArtistSubmissionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ArtistSubmissionModal({ open, onOpenChange }: ArtistSubmissionModalProps) {
  const [method, setMethod] = useState<SubmissionMethod>('digital');
  const [artistName, setArtistName] = useState('');
  const [artistEmail, setArtistEmail] = useState('');
  const [artistPhone, setArtistPhone] = useState('');
  const [artworkTitle, setArtworkTitle] = useState('');
  const [mediumDimensions, setMediumDimensions] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [dropoffNotes, setDropoffNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    artworkTitle: string;
    method: SubmissionMethod;
    artistEmail: string;
  } | null>(null);

  function resetForm() {
    setArtistName('');
    setArtistEmail('');
    setArtistPhone('');
    setArtworkTitle('');
    setMediumDimensions('');
    setProposedPrice('');
    setDescription('');
    setPreferredDate('');
    setDropoffNotes('');
    setFile(null);
    setReceipt(null);
  }

  function handleClose(nextOpen: boolean) {
    if (!nextOpen) {
      resetForm();
    }
    onOpenChange(nextOpen);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (method === 'digital' && !file) {
      toast.error('Please attach a high-resolution artwork image or portfolio PDF.');
      return;
    }

    setSubmitting(true);
    try {
      let fileUrl = '';
      if (file) {
        fileUrl = await uploadStorageFile('artist-submissions', file, 'submissions');
      }

      await submitArtistWork({
        artist_name: artistName,
        artist_email: artistEmail,
        artist_phone: artistPhone,
        artwork_title: artworkTitle,
        medium_dimensions: mediumDimensions,
        proposed_price_zar: Number(proposedPrice || 0),
        description,
        submission_method: method,
        artwork_file_url: fileUrl,
        preferred_dropoff_date: method === 'physical' ? preferredDate : '',
        dropoff_notes: method === 'physical' ? dropoffNotes : '',
      });

      setReceipt({
        artworkTitle,
        method,
        artistEmail,
      });
      toast.success('Submission received. Receipt email dispatched.');
    } catch (err) {
      toast.error((err as Error).message || 'Unable to submit work. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Submit Your Work</DialogTitle>
          <DialogDescription>
            Submit an artwork digitally for curatorial review or request a physical drop-off at 101
            Plein Street, Cape Town.
          </DialogDescription>
        </DialogHeader>

        {receipt ? (
          <div className="space-y-5 border border-[#111111] bg-[#FAFAFA] p-6">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#111111]">
              <Check className="h-4 w-4" />
              <span>Received — Check your inbox</span>
            </div>
            <div className="space-y-2 text-sm text-[#404040] leading-relaxed">
              <p>
                We have received <strong>{receipt.artworkTitle}</strong> via{' '}
                <strong>
                  {receipt.method === 'digital'
                    ? 'Digital Upload'
                    : 'Physical Studio Drop-Off (101 Plein Street, Cape Town)'}
                </strong>
                .
              </p>
              <p className="text-xs text-[#525252]">
                An automated receipt email has been sent to <strong>{receipt.artistEmail}</strong>{' '}
                and our curatorial desk (ogseshabela@gmail.com) has been notified.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={() => handleClose(false)}>Done</Button>
              <Button variant="outline" onClick={resetForm}>
                Submit another work
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Pathway Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod('digital')}
                className={`border p-4 text-left transition-colors ${
                  method === 'digital'
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Upload className="h-4 w-4" />
                  <span>Digital Submission</span>
                </div>
                <p
                  className={`mt-1 text-xs ${
                    method === 'digital' ? 'text-white/75' : 'text-[#737373]'
                  }`}
                >
                  Upload high-res artwork file directly
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMethod('physical')}
                className={`border p-4 text-left transition-colors ${
                  method === 'physical'
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-medium">
                  <MapPin className="h-4 w-4" />
                  <span>Physical Studio Drop-Off</span>
                </div>
                <p
                  className={`mt-1 text-xs ${
                    method === 'physical' ? 'text-white/75' : 'text-[#737373]'
                  }`}
                >
                  101 Plein Street, Cape Town
                </p>
              </button>
            </div>

            {/* Artist Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="sub-name">Full Name *</Label>
                <Input
                  id="sub-name"
                  required
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  placeholder="e.g. Litha Mayiya"
                />
              </div>
              <div>
                <Label htmlFor="sub-email">Email Address *</Label>
                <Input
                  id="sub-email"
                  type="email"
                  required
                  value={artistEmail}
                  onChange={(e) => setArtistEmail(e.target.value)}
                  placeholder="artist@example.co.za"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="sub-phone">Phone / WhatsApp Number *</Label>
                <Input
                  id="sub-phone"
                  required
                  value={artistPhone}
                  onChange={(e) => setArtistPhone(e.target.value)}
                  placeholder="061 000 0000"
                />
              </div>
              <div>
                <Label htmlFor="sub-price">Proposed Price (ZAR) *</Label>
                <Input
                  id="sub-price"
                  type="number"
                  min={0}
                  required
                  value={proposedPrice}
                  onChange={(e) => setProposedPrice(e.target.value)}
                  placeholder="e.g. 8500"
                />
              </div>
            </div>

            {/* Artwork Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="sub-title">Artwork Title *</Label>
                <Input
                  id="sub-title"
                  required
                  value={artworkTitle}
                  onChange={(e) => setArtworkTitle(e.target.value)}
                  placeholder="Title of the work"
                />
              </div>
              <div>
                <Label htmlFor="sub-medium">Medium &amp; Dimensions *</Label>
                <Input
                  id="sub-medium"
                  required
                  value={mediumDimensions}
                  onChange={(e) => setMediumDimensions(e.target.value)}
                  placeholder="e.g. Oil on canvas · 80 × 60 cm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <Label htmlFor="sub-statement">Description / Artist Statement *</Label>
                <span className="text-[11px] text-[#737373] tabular-nums">
                  {description.trim().length} characters
                </span>
              </div>
              <Textarea
                id="sub-statement"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us about the work, its conceptual grounding, and condition."
              />
            </div>

            {method === 'digital' ? (
              <div>
                <Label htmlFor="sub-file">High-Resolution Artwork File (JPG, PNG, or PDF) *</Label>
                <label
                  htmlFor="sub-file"
                  className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-4 py-6 text-center transition-colors hover:border-[#111111]"
                >
                  <Upload className="h-5 w-5 text-[#525252] mb-2" />
                  <span className="text-sm text-[#111111]">
                    {file ? file.name : 'Choose artwork image or portfolio PDF'}
                  </span>
                  <span className="mt-1 text-xs text-[#737373]">
                    Uploaded directly to the OSSP artist-submissions archive
                  </span>
                  <input
                    id="sub-file"
                    type="file"
                    accept="image/*,.pdf"
                    className="sr-only"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-4 border border-[#E5E5E5] bg-[#FAFAFA] p-4">
                <div className="text-xs text-[#525252]">
                  Physical drop-offs are reviewed by appointment at{' '}
                  <strong className="text-[#111111]">101 Plein Street, Cape Town, 8001</strong>.
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="sub-dropoff-date">Preferred Drop-Off Date *</Label>
                    <Input
                      id="sub-dropoff-date"
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sub-optional-file">Reference Photo (Optional)</Label>
                    <Input
                      id="sub-optional-file"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="sub-dropoff-notes">Drop-Off Notes / Framing Details</Label>
                  <Textarea
                    id="sub-dropoff-notes"
                    value={dropoffNotes}
                    onChange={(e) => setDropoffNotes(e.target.value)}
                    placeholder="Indicate framing status, preferred time window, or special handling notes."
                    className="min-h-[80px]"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="subtle" onClick={() => handleClose(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending to the Studio...
                  </>
                ) : method === 'digital' ? (
                  'Send Digital Submission'
                ) : (
                  'Request Physical Drop-Off'
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
