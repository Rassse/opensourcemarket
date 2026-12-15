import { useEffect, useState } from "react";
import { MapPin, Route, Truck } from "lucide-react";
import { useApp } from "../services/AppContext";
import { deliveryService } from "../services/deliveryService";
import type { DeliveryRequest } from "../types";

export function MapPage() {
  const { user } = useApp();
  const [items, setItems] = useState<DeliveryRequest[]>([]);
  useEffect(() => { void deliveryService.list().then(setItems); }, []);
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Geographical overview</p><h1 className="page-title">Delivery map</h1><p className="mt-1 text-sm text-slate-500">A schematic view of available requests. Coordinates are mock data.</p></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_290px]">
        <section className="relative min-h-[520px] overflow-hidden rounded-2xl border border-slate-200 bg-[#e8efd9] shadow-sm">
          <div className="map-grid absolute inset-0 opacity-70"/>
          <div className="absolute -right-10 top-12 h-32 w-[55%] rotate-12 rounded-full border-[18px] border-sky-200/90"/>
          <div className="absolute left-0 top-[48%] h-5 w-full bg-white shadow-[0_0_0_2px_#1e293b]"/>
          <div className="absolute left-[38%] top-0 h-full w-5 bg-white shadow-[0_0_0_2px_#1e293b]"/>
          <div className="absolute left-[70%] top-0 h-full w-4 bg-white shadow-[0_0_0_2px_#1e293b]"/>
          <div className="absolute left-0 top-[24%] h-4 w-[75%] bg-white shadow-[0_0_0_2px_#1e293b]"/>
          <div className="absolute left-[15%] top-[72%] h-4 w-[80%] bg-white shadow-[0_0_0_2px_#1e293b]"/>
          <div className="absolute left-[18%] top-[49%] h-[24%] w-[52%] border-b-[7px] border-l-[7px] border-t-[7px] border-rose-500"/>
          <div className="absolute left-4 top-4 rounded-xl border border-slate-300 bg-white/95 p-3 text-xs shadow-sm">
            <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-400"/>Courier</p>
            <p className="mt-2 flex items-center gap-2"><span className="h-3 w-3 rotate-45 rounded-sm bg-blue-400"/>Delivery request</p>
            <p className="mt-2 flex items-center gap-2"><span className="h-1 w-4 bg-rose-500"/>Route (illustrative)</p>
          </div>
          {items.slice(0, 5).map((item, index) => (
            <div key={item.request_id} className="absolute" style={{ left: `${18 + (index * 17) % 68}%`, top: `${25 + (index * 19) % 57}%` }}>
              <div className="flex items-center gap-1 rounded-full border-2 border-slate-900 bg-blue-100 p-2 shadow-md"><MapPin size={17}/></div>
              <span className="mt-1 block whitespace-nowrap rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-bold shadow">€{item.offered_price.toFixed(2)}</span>
            </div>
          ))}
          <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold shadow"><span className="grid h-8 w-8 place-items-center rounded-full bg-amber-100 text-amber-700"><Truck size={17}/></span>{user.username} · {user.current_city}</div>
        </section>
        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-100 text-amber-700"><Truck size={28}/></div>
            <h2 className="mt-3 text-center font-extrabold">{user.username}</h2>
            <p className="text-center text-xs capitalize text-slate-500">{user.role}</p>
            <div className="my-4 border-t border-slate-100"/>
            <Info label="Operating region" value={user.operating_region}/>
            <Info label="Current location" value={user.current_city}/>
            <Info label="Search radius" value={`${user.search_radius_km} km`}/>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="font-bold">Visible requests</p><p className="mt-1 text-3xl font-extrabold text-amber-700">{items.length}</p><p className="text-xs text-slate-500">Available in mock dataset</p>
          </section>
        </aside>
      </div>
      <p className="flex items-start gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-900"><Route size={17} className="mt-0.5 shrink-0"/>Map integration is a placeholder. The backend should provide validated coordinates; a real map provider can be connected when the group decides on its mapping approach.</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="mb-3"><p className="text-xs text-slate-500">{label}</p><p className="text-sm font-semibold">{value}</p></div>;
}