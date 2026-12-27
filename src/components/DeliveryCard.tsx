import { ArrowRight, Clock3, MapPin, Package, ShoppingBag, Trash2, Truck } from "lucide-react";
import type { DeliveryRequest } from "../types";

const categoryLabel: Record<string, string> = {
  food: "Food", electronics: "Electronics", furniture: "Furniture",
  clothing: "Clothing", books: "Books", other: "Other",
};

//Claude used to make the styling consisntent with existing styling in file

export function DeliveryCard({ item, onAccept, onDelete }: {
  item: DeliveryRequest;
  onAccept: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const Icon = item.product_category === "food" ? ShoppingBag : Package;
  const age = Math.max(1, Math.floor((Date.now() - new Date(item.created_at).getTime()) / 60_000));
  return (
    <article className="card-hover rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex gap-4">
        <div className="hidden h-14 w-14 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700 sm:grid">
          <Icon size={25}/>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">
              {categoryLabel[item.product_category]} · {item.post_type === "pickup" ? "Pickup" : "Delivery"}
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-400"><Clock3 size={13}/>{age} min ago</span>
          </div>
          <h3 className="mt-2 text-base font-bold tracking-tight sm:text-lg">{item.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-slate-500">
            <MapPin size={14}/>{item.pickup_location.address}, {item.pickup_location.city}
            <ArrowRight size={13}/>{item.destination_location.address}, {item.destination_location.city}
          </p>
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.description}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">Request #{item.request_id.slice(-4)}</span>
            <div className="flex items-center gap-3">
              <strong className="text-lg font-extrabold text-amber-700">€{item.offered_price.toFixed(2)}</strong>
              {onDelete && (
                <button className="btn-secondary px-4! py-2!" onClick={() => onDelete(item.request_id)}>
                  <Trash2 size={15}/>Delete
                </button>
              )}
              <button className="btn-primary px-4! py-2!" onClick={() => onAccept(item.request_id)}>
                <Truck size={15}/>Accept
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
