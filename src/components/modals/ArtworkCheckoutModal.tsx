import React, { useState } from 'react';
import {
  Check,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { confirmOrderPayment, createPendingOrder } from '@/lib/api';
import { formatZar, getSiteOrigin } from '@/lib/utils';
import type { CatalogueItem, DeliveryMethod, Order } from '@/types/database';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface ArtworkCheckoutModalProps {
  item: CatalogueItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchaseComplete: (confirmedOrder: Order) => void;
}

type Step = 'detail' | 'checkout' | 'gateway' | 'confirmed';
type PaymentMethod = 'payfast' | 'yoco' | 'paystack';

export function ArtworkCheckoutModal({
  item,
  open,
  onOpenChange,
  onPurchaseComplete,
}: ArtworkCheckoutModalProps) {
  const [step, setStep] = useState<Step>('detail');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('studio_collection');
  const [shippingAddress, setShippingAddress] = useState('');
  const [gateway, setGateway] = useState<PaymentMethod>('payfast');
  const [busy, setBusy] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  function resetState() {
    setStep('detail');
    setBuyerName('');
    setBuyerEmail('');
    setBuyerPhone('');
    setDeliveryMethod('studio_collection');
    setShippingAddress('');
    setGateway('payfast');
    setPendingOrder(null);
    setConfirmedOrder(null);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) resetState();
    onOpenChange(nextOpen);
  }

  if (!item) return null;

  const isSold = item.status === 'sold';

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    if (deliveryMethod === 'nationwide_courier' && shippingAddress.trim().length < 8) {
      toast.error('Please enter your complete delivery address for nationwide courier.');
      return;
    }

    setBusy(true);
    try {
      const order = await createPendingOrder({
        item,
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        buyer_phone: buyerPhone,
        delivery_method: deliveryMethod,
        shipping_address: shippingAddress,
        payment_gateway: gateway,
      });
      setPendingOrder(order);
      setStep('gateway');
      toast.success(`Order ${order.order_reference} created. Complete payment below.`);
    } catch (err) {
      toast.error((err as Error).message || 'Unable to initiate order.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmPayment() {
    if (!pendingOrder) return;
    setBusy(true);
    try {
      const paymentRef = `${gateway.toUpperCase()}-${Date.now().toString().slice(-7)}`;
      const paid = await confirmOrderPayment(pendingOrder, paymentRef);
      setConfirmedOrder(paid);
      setStep('confirmed');
      onPurchaseComplete(paid);
      toast.success(
        item?.category === 'artwork'
          ? 'Payment confirmed. Artwork reserved as Sold and confirmation email dispatched.'
          : 'Payment confirmed. Order confirmation email dispatched.'
      );
    } catch (err) {
      toast.error((err as Error).message || 'Payment confirmation failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const payfastMerchantId = (import.meta.env.VITE_PAYFAST_MERCHANT_ID as string) || '10000100';
  const payfastMerchantKey =
    (import.meta.env.VITE_PAYFAST_MERCHANT_KEY as string) || '46f0cd694581a';
  const payfastSandbox = (import.meta.env.VITE_PAYFAST_SANDBOX as string) !== 'false';
  const payfastAction = payfastSandbox
    ? 'https://sandbox.payfast.co.za/eng/process'
    : 'https://www.payfast.co.za/eng/process';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl">
        {/* STEP 1: ITEM DETAIL VIEW */}
        {step === 'detail' && (
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="max-h-[440px] w-full object-contain mx-auto"
                />
              </div>
            </div>

            <div className="md:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant={isSold ? 'sold' : 'available'}>
                    {isSold ? 'Sold' : item.status === 'reserved' ? 'Reserved' : 'Available'}
                  </Badge>
                  <span className="text-xs text-[#737373] capitalize">{item.category}</span>
                </div>

                <div>
                  <p className="text-xs text-[#737373]">{item.artist_name}</p>
                  <DialogTitle className="mt-1">{item.title}</DialogTitle>
                </div>

                <div className="font-serif text-2xl text-[#111111]">
                  {formatZar(item.price_zar)}
                </div>

                <dl className="divide-y divide-[#F0F0F0] border-y border-[#E5E5E5] text-xs">
                  {item.medium && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#737373]">Medium / Specs</dt>
                      <dd className="text-right text-[#111111]">{item.medium}</dd>
                    </div>
                  )}
                  {item.dimensions && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#737373]">Dimensions</dt>
                      <dd className="text-right text-[#111111]">{item.dimensions}</dd>
                    </div>
                  )}
                  {item.edition && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#737373]">Edition</dt>
                      <dd className="text-right text-[#111111]">{item.edition}</dd>
                    </div>
                  )}
                  {item.year && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#737373]">Year</dt>
                      <dd className="text-right text-[#111111]">{item.year}</dd>
                    </div>
                  )}
                </dl>

                <p className="text-sm text-[#525252] leading-relaxed">{item.description}</p>
              </div>

              <div className="space-y-2.5">
                <Button
                  size="lg"
                  className="w-full"
                  disabled={isSold || item.status === 'reserved'}
                  onClick={() => setStep('checkout')}
                >
                  {isSold ? 'Sold — Unavailable' : 'Acquire / Buy Now'}
                </Button>
                <p className="text-[11px] text-[#737373] text-center">
                  Free Cape Town studio collection (101 Plein Street) or insured nationwide courier.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: BUYER CHECKOUT DETAILS */}
        {step === 'checkout' && (
          <form onSubmit={handleCreateOrder} className="space-y-6">
            <DialogHeader>
              <DialogTitle>Acquisition Checkout</DialogTitle>
              <DialogDescription>
                {item.title} by {item.artist_name} · <strong>{formatZar(item.price_zar)}</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="buyer-name">Full Name *</Label>
                <Input
                  id="buyer-name"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div>
                <Label htmlFor="buyer-email">Email Address *</Label>
                <Input
                  id="buyer-email"
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="collector@example.co.za"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="buyer-phone">Phone / WhatsApp Number *</Label>
              <Input
                id="buyer-phone"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="082 000 0000"
              />
            </div>

            {/* Delivery Method */}
            <div className="space-y-3">
              <Label>Delivery Method *</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('studio_collection')}
                  className={`border p-4 text-left transition-colors ${
                    deliveryMethod === 'studio_collection'
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <MapPin className="h-4 w-4" />
                    <span>Studio Collection (Free)</span>
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      deliveryMethod === 'studio_collection' ? 'text-white/75' : 'text-[#737373]'
                    }`}
                  >
                    101 Plein Street, Cape Town, 8000
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('nationwide_courier')}
                  className={`border p-4 text-left transition-colors ${
                    deliveryMethod === 'nationwide_courier'
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Truck className="h-4 w-4" />
                    <span>Nationwide Courier</span>
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      deliveryMethod === 'nationwide_courier' ? 'text-white/75' : 'text-[#737373]'
                    }`}
                  >
                    Tracked art-safe packaging across South Africa
                  </p>
                </button>
              </div>
            </div>

            {deliveryMethod === 'nationwide_courier' && (
              <div>
                <Label htmlFor="shipping-address">Shipping Street Address, City &amp; Postal Code *</Label>
                <Input
                  id="shipping-address"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="e.g. 44 Jan Smuts Ave, Johannesburg, 2193"
                />
              </div>
            )}

            {/* Payment Gateway Selector */}
            <div className="space-y-2.5">
              <Label>South African Payment Gateway</Label>
              <div className="grid grid-cols-3 gap-2.5">
                {(['payfast', 'yoco', 'paystack'] as PaymentMethod[]).map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => setGateway(provider)}
                    className={`border py-2.5 px-3 text-xs font-medium capitalize transition-colors ${
                      gateway === provider
                        ? 'border-[#111111] bg-[#FAFAFA] text-[#111111]'
                        : 'border-[#E5E5E5] text-[#737373] hover:text-[#111111]'
                    }`}
                  >
                    {provider === 'payfast'
                      ? 'PayFast (Card / EFT)'
                      : provider === 'yoco'
                        ? 'Yoco Online'
                        : 'Paystack ZA'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-5">
              <Button type="button" variant="subtle" onClick={() => setStep('detail')}>
                Back to Artwork
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  `Continue to Payment (${formatZar(item.price_zar)})`
                )}
              </Button>
            </div>
          </form>
        )}

        {/* STEP 3: ONLINE PAYMENT GATEWAY / STAGING HANDLER */}
        {step === 'gateway' && pendingOrder && (
          <div className="space-y-6">
            <DialogHeader>
              <DialogTitle>Complete Online Payment</DialogTitle>
              <DialogDescription>
                Order <strong>{pendingOrder.order_reference}</strong> is pending payment.
              </DialogDescription>
            </DialogHeader>

            <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#737373]">Item</span>
                <span className="font-medium text-[#111111]">{pendingOrder.item_title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737373]">Buyer</span>
                <span className="text-[#111111]">{pendingOrder.buyer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737373]">Delivery</span>
                <span className="text-[#111111]">
                  {pendingOrder.delivery_method === 'studio_collection'
                    ? 'Studio Collection (101 Plein St — Free)'
                    : 'Nationwide Courier'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5E5E5] pt-3">
                <span className="font-medium text-[#111111]">Total Payable (ZAR)</span>
                <span className="font-serif text-xl text-[#111111]">
                  {formatZar(pendingOrder.amount_zar)}
                </span>
              </div>
            </div>

            <div className="border border-[#E5E5E5] bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#111111]">
                <CreditCard className="h-4 w-4" />
                <span className="uppercase tracking-[0.08em]">
                  {gateway} Checkout — Card, Instant EFT &amp; Digital Wallets
                </span>
              </div>
              <p className="text-xs text-[#525252] leading-relaxed">
                Confirm payment using the staging handler below to immediately mark the order as{' '}
                <strong>Paid</strong>, lock unique artworks as <strong>Sold</strong>, and trigger
                automated Buyer Confirmation and Admin Sale Alert emails—or launch the live PayFast
                sandbox redirect.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleConfirmPayment} disabled={busy} className="flex-1">
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming Payment...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Complete Test / Staging Payment ({formatZar(pendingOrder.amount_zar)})
                    </>
                  )}
                </Button>

                {gateway === 'payfast' && (
                  <form action={payfastAction} method="post" target="_blank">
                    <input type="hidden" name="merchant_id" value={payfastMerchantId} />
                    <input type="hidden" name="merchant_key" value={payfastMerchantKey} />
                    <input type="hidden" name="return_url" value={`${getSiteOrigin()}/shop`} />
                    <input type="hidden" name="cancel_url" value={`${getSiteOrigin()}/shop`} />
                    <input type="hidden" name="name_first" value={pendingOrder.buyer_name} />
                    <input type="hidden" name="email_address" value={pendingOrder.buyer_email} />
                    <input type="hidden" name="m_payment_id" value={pendingOrder.order_reference} />
                    <input type="hidden" name="custom_str1" value={pendingOrder.id} />
                    <input type="hidden" name="amount" value={pendingOrder.amount_zar.toFixed(2)} />
                    <input type="hidden" name="item_name" value={pendingOrder.item_title} />
                    <Button type="submit" variant="outline" className="w-full sm:w-auto">
                      Open PayFast Portal
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: ORDER CONFIRMATION RECEIPT */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="space-y-6">
            <div className="inline-flex h-11 w-11 items-center justify-center bg-[#111111] text-white">
              <Check className="h-5 w-5" />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-serif text-3xl text-[#111111]">Acquisition Confirmed</h2>
              <p className="text-sm text-[#525252]">
                Thank you, {confirmedOrder.buyer_name}. Your confirmation email has been dispatched
                to <strong>{confirmedOrder.buyer_email}</strong> and Ofentse Seshabela Studio has
                been notified.
              </p>
            </div>

            <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#737373]">Order Reference</span>
                <span className="font-medium text-[#111111]">{confirmedOrder.order_reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737373]">Payment Reference</span>
                <span className="text-[#111111]">{confirmedOrder.payment_reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737373]">Work / Item</span>
                <span className="text-[#111111]">{confirmedOrder.item_title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737373]">Amount Paid</span>
                <span className="font-medium text-[#111111]">
                  {formatZar(confirmedOrder.amount_zar)}
                </span>
              </div>
              <div className="border-t border-[#E5E5E5] pt-3 text-xs text-[#525252]">
                {confirmedOrder.delivery_method === 'studio_collection' ? (
                  <span>
                    <strong>Collection:</strong> 101 Plein Street, Cape Town, 8000 (Free). We will
                    contact you on {confirmedOrder.buyer_phone} to arrange viewing &amp; handover.
                  </span>
                ) : (
                  <span>
                    <strong>Nationwide Courier:</strong> Dispatching to{' '}
                    {confirmedOrder.shipping_address}. Tracking details will follow via email.
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => handleOpenChange(false)}>Return to Shop</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
