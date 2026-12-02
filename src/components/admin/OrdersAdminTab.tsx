import { useMemo, useState } from 'react';
import { Check, MapPin, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { confirmOrderPayment, updateOrderFulfillment } from '@/lib/api';
import { cn, formatZar } from '@/lib/utils';
import type { FulfillmentStatus, Order } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Props {
  orders: Order[];
  onRefresh: () => Promise<void>;
}

export function OrdersAdminTab({ orders, onRefresh }: Props) {
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending'>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((o) => o.payment_status === filter);
  }, [orders, filter]);

  async function handleFulfillmentChange(orderId: string, next: FulfillmentStatus) {
    try {
      await updateOrderFulfillment(orderId, next);
      toast.success(`Order fulfillment updated to "${next.replace(/_/g, ' ')}".`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not update fulfillment status.');
    }
  }

  async function handleMarkPaid(order: Order) {
    try {
      await confirmOrderPayment(order, `MANUAL-${Date.now().toString().slice(-6)}`);
      toast.success(`Order ${order.order_reference} confirmed as Paid.`);
      await onRefresh();
    } catch (err) {
      toast.error((err as Error).message || 'Could not confirm payment.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-[#111111]">Orders &amp; Sales ({orders.length})</h2>
          <p className="text-xs text-[#737373]">
            Track collector acquisitions, studio collections at 101 Plein Street, and nationwide
            courier shipments.
          </p>
        </div>

        <div className="flex gap-2">
          {(['all', 'paid', 'pending'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={cn(
                'px-3.5 py-2 text-xs font-medium capitalize border transition-colors',
                filter === status
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#111111]'
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#737373]">
          No orders in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="border border-[#E5E5E5] bg-white p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#111111]">
                    {order.order_reference}
                  </span>
                  <Badge variant={order.payment_status === 'paid' ? 'default' : 'outline'}>
                    {order.payment_status}
                  </Badge>
                  <Badge variant="muted" className="capitalize">
                    {order.fulfillment_status.replace(/_/g, ' ')}
                  </Badge>
                  <span className="text-xs text-[#737373]">
                    {new Date(order.created_at).toLocaleString('en-ZA')}
                  </span>
                </div>

                <h3 className="font-serif text-xl text-[#111111]">
                  {order.item_title}{' '}
                  <span className="font-sans text-sm font-medium text-[#111111] ml-2">
                    {formatZar(order.amount_zar)}
                  </span>
                </h3>

                <p className="text-xs text-[#525252]">
                  Buyer: <strong>{order.buyer_name}</strong> · {order.buyer_email} ·{' '}
                  {order.buyer_phone}
                </p>

                <div className="flex items-center gap-2 text-xs text-[#525252]">
                  {order.delivery_method === 'studio_collection' ? (
                    <>
                      <MapPin className="h-3.5 w-3.5 text-[#111111]" />
                      <span>Studio Collection (101 Plein Street, Cape Town — Free)</span>
                    </>
                  ) : (
                    <>
                      <Truck className="h-3.5 w-3.5 text-[#111111]" />
                      <span>Nationwide Courier — {order.shipping_address}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {order.payment_status === 'pending' && (
                  <Button size="sm" onClick={() => handleMarkPaid(order)}>
                    <Check className="h-3.5 w-3.5" />
                    Confirm Payment
                  </Button>
                )}

                <select
                  aria-label={`Fulfillment status for ${order.order_reference}`}
                  value={order.fulfillment_status}
                  onChange={(e) =>
                    handleFulfillmentChange(order.id, e.target.value as FulfillmentStatus)
                  }
                  className="h-9 border border-[#E5E5E5] bg-white px-3 text-xs text-[#111111]"
                >
                  <option value="unfulfilled">Unfulfilled</option>
                  <option value="ready_for_collection">Ready for Collection</option>
                  <option value="shipped">Shipped</option>
                  <option value="collected">Collected / Fulfilled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
