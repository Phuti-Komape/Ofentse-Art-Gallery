import React, { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, Upload, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  createCatalogueItem,
  deleteCatalogueItem,
  updateCatalogueItem,
  uploadStorageFile,
} from '@/lib/api';
import { formatZar } from '@/lib/utils';
import type { CatalogueCategory, CatalogueItem, CatalogueStatus } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface Props {
  items: CatalogueItem[];
  onRefresh: () => Promise<void>;
}

export function CatalogueAdminTab({ items, onRefresh }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CatalogueCategory>('artwork');
  const [artistName, setArtistName] = useState('Ofentse Seshabela');
  const [priceZar, setPriceZar] = useState('');
  const [medium, setMedium] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<CatalogueStatus>('available');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editDescription, setEditDescription] = useState('');

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = '/assets/artworks/asina-mali-supermarket.jpg';
      if (photoFile) {
        imageUrl = await uploadStorageFile('studio-media', photoFile, 'catalogue');
      }

      await createCatalogueItem({
        title: title.trim(),
        category,
        artist_name: artistName.trim(),
        price_zar: Number(priceZar || 0),
        medium: medium.trim(),
        dimensions: dimensions.trim(),
        year: String(new Date().getFullYear()),
        edition: category === 'artwork' ? 'Unique original work' : 'Studio Edition',
        description: description.trim(),
        image_url: imageUrl,
        status,
        featured: false,
      });

      toast.success(`"${title}" published to catalogue.`);
      setTitle('');
      setPriceZar('');
      setMedium('');
      setDimensions('');
      setDescription('');
      setPhotoFile(null);
      setShowAdd(false);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Failed to add catalogue item.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(item: CatalogueItem) {
    const nextStatus: CatalogueStatus = item.status === 'available' ? 'sold' : 'available';
    try {
      await updateCatalogueItem(item.id, { status: nextStatus });
      toast.success(`Marked "${item.title}" as ${nextStatus}.`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Status update failed.');
    }
  }

  async function handleSaveInlineEdit(id: string) {
    try {
      await updateCatalogueItem(id, {
        price_zar: Number(editPrice || 0),
        description: editDescription.trim(),
      });
      setEditingId(null);
      toast.success('Catalogue item updated.');
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not save edits.');
    }
  }

  async function handleDelete(item: CatalogueItem) {
    if (!window.confirm(`Delete "${item.title}" from the catalogue?`)) return;
    try {
      await deleteCatalogueItem(item.id);
      toast.success(`Deleted "${item.title}".`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Delete failed.');
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#111111]">
            Catalogue Management ({items.length})
          </h2>
          <p className="text-xs text-[#737373]">
            Upload artworks, merchandise, and studio products directly to the studio-media bucket.
          </p>
        </div>
        <Button onClick={() => setShowAdd((prev) => !prev)}>
          <Plus className="h-4 w-4" />
          {showAdd ? 'Close Form' : 'Add New Item'}
        </Button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddItem}
          className="border border-[#111111] bg-white p-6 space-y-5"
        >
          <h3 className="font-serif text-xl text-[#111111]">Add New Catalogue Item</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="cat-title">Title *</Label>
              <Input
                id="cat-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Artwork or product title"
              />
            </div>
            <div>
              <Label htmlFor="cat-category">Category *</Label>
              <select
                id="cat-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CatalogueCategory)}
                className="flex h-11 w-full border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              >
                <option value="artwork">Artwork</option>
                <option value="merchandise">Merchandise</option>
                <option value="product">Product</option>
              </select>
            </div>
            <div>
              <Label htmlFor="cat-status">Status *</Label>
              <select
                id="cat-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CatalogueStatus)}
                className="flex h-11 w-full border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              >
                <option value="available">Available</option>
                <option value="sold">Sold</option>
                <option value="reserved">Reserved</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <Label htmlFor="cat-artist">Artist Name *</Label>
              <Input
                id="cat-artist"
                required
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="cat-price">Price (ZAR) *</Label>
              <Input
                id="cat-price"
                type="number"
                min={0}
                required
                value={priceZar}
                onChange={(e) => setPriceZar(e.target.value)}
                placeholder="18500"
              />
            </div>
            <div>
              <Label htmlFor="cat-medium">Medium / Specs *</Label>
              <Input
                id="cat-medium"
                required
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="Smoke drawing on paper"
              />
            </div>
            <div>
              <Label htmlFor="cat-dim">Dimensions</Label>
              <Input
                id="cat-dim"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="90 × 70 cm"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="cat-desc">Description *</Label>
            <Textarea
              id="cat-desc"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Curatorial description, edition notes, or care details"
              className="min-h-[84px]"
            />
          </div>

          <div>
            <Label htmlFor="cat-photo">Upload Photo (studio-media bucket)</Label>
            <label
              htmlFor="cat-photo"
              className="flex cursor-pointer items-center gap-3 border border-dashed border-[#CCCCCC] bg-[#FAFAFA] px-4 py-3 text-sm hover:border-[#111111]"
            >
              <Upload className="h-4 w-4 text-[#525252]" />
              <span>{photoFile ? photoFile.name : 'Select image from computer or phone camera'}</span>
              <input
                id="cat-photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="subtle" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save to Catalogue'}
            </Button>
          </div>
        </form>
      )}

      {/* Catalogue Table / Cards */}
      {items.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-white p-10 text-center space-y-2">
          <h3 className="font-serif text-2xl text-[#111111]">No live shop items yet</h3>
          <p className="text-sm text-[#525252] max-w-md mx-auto">
            Your Supabase catalogue is clean and ready. Click <strong>Add New Item</strong> above to
            publish your first original artwork or piece of studio merchandise.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white">
        {items.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="p-4 sm:p-5 flex flex-col gap-4 md:flex-row md:items-center">
              <div className="h-20 w-20 shrink-0 border border-[#E5E5E5] bg-[#FAFAFA] p-1">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif text-xl text-[#111111]">{item.title}</h4>
                  <Badge variant={item.status === 'available' ? 'available' : 'sold'}>
                    {item.status}
                  </Badge>
                  <Badge variant="muted" className="capitalize">
                    {item.category}
                  </Badge>
                </div>
                <p className="text-xs text-[#737373]">
                  {item.artist_name} · {item.medium} {item.dimensions ? `· ${item.dimensions}` : ''}
                </p>

                {isEditing ? (
                  <div className="grid gap-2 pt-2 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <Input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        placeholder="Price ZAR"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <Input
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Description"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 flex gap-1">
                      <Button
                        size="sm"
                        onClick={() => handleSaveInlineEdit(item.id)}
                        className="h-9 px-2.5"
                        aria-label="Save edits"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="subtle"
                        onClick={() => setEditingId(null)}
                        className="h-9 px-2.5"
                        aria-label="Cancel edits"
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#525252] line-clamp-1">{item.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-sm font-medium text-[#111111] mr-2">
                  {formatZar(item.price_zar)}
                </span>
                <Button size="sm" variant="subtle" onClick={() => handleToggleStatus(item)}>
                  Mark {item.status === 'available' ? 'Sold' : 'Available'}
                </Button>
                <Button
                  size="sm"
                  variant="subtle"
                  onClick={() => {
                    setEditingId(item.id);
                    setEditPrice(String(item.price_zar));
                    setEditDescription(item.description);
                  }}
                  aria-label="Edit item"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="subtle"
                  onClick={() => handleDelete(item)}
                  aria-label="Delete item"
                  className="text-[#991B1B] hover:border-[#991B1B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
}
