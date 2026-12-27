import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, MapPin, Plus, Search, SlidersHorizontal } from "lucide-react";
import { DeliveryCard } from "../components/DeliveryCard";
import { Modal } from "../components/Modal";
import { useApp } from "../services/AppContext";
import { deliveryService } from "../services/deliveryService";
import type { CreateDeliveryInput, DeliveryFilters, ProductCategory } from "../types";
import { citiesOf } from "../data/regions";

// AI USAGE: Claude added the region and city selects, using selected regions/cities from src\data\regions.ts.
// On the web app these changes can be seen as an ablitiy to filter cities on the feed window.
// Claude modified create()

const emptyFilters: DeliveryFilters = {
  postType: "all", categories: [], city: "all", minPrice: "", maxPrice: "", postedFrom: "", postedUntil: "",
};

export function Feed() {
  const { user, refreshDeliveries } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [city, setCity] = useState(user.current_city);
  const [radius, setRadius] = useState(user.search_radius_km);
  const [filters, setFilters] = useState<DeliveryFilters>(emptyFilters);
  const [rows, setRows] = useState(awaitableEmpty);
  const [filterOpen, setFilterOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(searchParams.get("new") === "1");
  const [notice, setNotice] = useState("");
  const cities = citiesOf(user.operating_region);

  // Switching region in the settings moves the search to that region's cities.
  useEffect(() => {
    setCity(user.current_city);
    setFilters((current) => ({ ...current, city: "all" }));
  }, [user.operating_region, user.current_city]);

  useEffect(() => {
    void load();
  }, [filters, city, radius]);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setNewOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  async function load() {
    try {
      const next = await deliveryService.list({ ...filters, city: filters.city === "all" ? city : filters.city, radiusKm: radius });
      setRows(next);
    } catch {
      setNotice("Could not load deliveries. Check that the backend and database are running.");
    }
    console.log(user)
  }

  async function accept(id: string) {
    try {
      await deliveryService.accept(id);
      await load();
      await refreshDeliveries();
      setNotice("Delivery accepted.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not accept delivery.");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Really delete?")) return;
    try {
      await deliveryService.delete(id);
      await load();
      await refreshDeliveries();
      setNotice("Delivery request deleted!");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Couldn't delete delivery request!");
    }
  }

  async function create(input: CreateDeliveryInput) {
    try {
      await deliveryService.create(input, user.user_id);
      await load();
      await refreshDeliveries();
      setNewOpen(false);
      setNotice("Your delivery request has been published.");
    } catch (error) {
      setNewOpen(false);
      setNotice(error instanceof Error ? error.message : "Could not publish the delivery request.");
    }
  }

  const count = useMemo(() => rows.length, [rows]);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Marketplace</p><h1 className="page-title">Delivery feed</h1><p className="mt-1 text-sm text-slate-500">Find requests that need a courier.</p></div>
        <button className="btn-primary" onClick={() => setNewOpen(true)}><Plus size={17}/>New request</button>
      </div>
      {notice && <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto_auto]">
          <label className="form-label"><span className="flex items-center gap-2"><MapPin size={15}/>Pickup city</span>
            <select className="form-input" value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((name) => <option key={name}>{name}</option>)}</select>
          </label>
          <label className="form-label">Search radius
            <select className="form-input" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>{[5, 10, 25, 50, 100, 250].map((n) => <option key={n} value={n}>{n} km</option>)}</select>
          </label>
          <button className="btn-secondary self-end" onClick={() => setFilterOpen(true)}><SlidersHorizontal size={16}/>Filters</button>
          <button className="btn-primary self-end" onClick={() => void load()}><Search size={16}/>Search</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span>{count} available request{count === 1 ? "" : "s"}</span><span>Showing requests near {city} · {radius} km</span></div>
      </section>
      <div className="grid gap-3">
        {rows.length ? rows.map((item) => <DeliveryCard key={item.request_id} item={item} onAccept={(id) => void accept(id)} onDelete={item.publisher_id.toString() === user.user_id.toString() ? (id) => void remove(id) : undefined}/>) :
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><Filter className="mx-auto text-slate-300" size={32}/><h2 className="mt-3 font-bold">No matching requests</h2><p className="mt-1 text-sm text-slate-500">Try another city or adjust your filters.</p><button className="btn-secondary mt-4" onClick={() => { setFilters(emptyFilters); setCity(user.current_city); }}>Clear filters</button></div>}
      </div>
      {filterOpen && <FilterModal filters={filters} cities={cities} onClose={() => setFilterOpen(false)} onApply={(next) => { setFilters(next); setFilterOpen(false); }}/>}
      {newOpen && <NewPostModal cities={cities} defaultCity={city} onClose={() => setNewOpen(false)} onCreate={create}/>}
    </div>
  );
}

// Explicit type annotation keeps the initial state strongly typed without a
// separate mock value in the page.
const awaitableEmpty: import("../types").DeliveryRequest[] = [];

function FilterModal({ filters, cities, onClose, onApply }: {
  filters: DeliveryFilters; cities: string[]; onClose: () => void; onApply: (filters: DeliveryFilters) => void;
}) {
  const [draft, setDraft] = useState(filters);
  const categories: ProductCategory[] = ["food", "electronics", "furniture", "clothing", "books", "other"];
  function toggleCategory(category: ProductCategory) {
    setDraft((current) => ({ ...current, categories: current.categories.includes(category)
      ? current.categories.filter((item) => item !== category) : [...current.categories, category] }));
  }
  return <Modal title="Filter delivery requests" onClose={onClose} wide>
    <div className="space-y-5">
      <div><p className="form-label">Post type</p><div className="flex gap-2">{(["all", "pickup", "deliver"] as const).map((type) =>
        <button key={type} onClick={() => setDraft({ ...draft, postType: type })} className={`chip ${draft.postType === type ? "chip-active" : ""}`}>{type === "all" ? "All" : type === "pickup" ? "Pick up" : "Deliver"}</button>)}</div></div>
      <div><p className="form-label">Product category</p><div className="flex flex-wrap gap-2">{categories.map((category) =>
        <button key={category} onClick={() => toggleCategory(category)} className={`chip capitalize ${draft.categories.includes(category) ? "chip-active" : ""}`}>{category}</button>)}</div></div>
      <label className="form-label">Posted in<select className="form-input" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })}><option value="all">Any location</option>{cities.map((item) => <option key={item}>{item}</option>)}</select></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="form-label">Minimum price (€)<input className="form-input" type="number" min="0" value={draft.minPrice} onChange={(e) => setDraft({ ...draft, minPrice: e.target.value === "" ? "" : Number(e.target.value) })}/></label>
        <label className="form-label">Maximum price (€)<input className="form-input" type="number" min="0" value={draft.maxPrice} onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value === "" ? "" : Number(e.target.value) })}/></label>
        <label className="form-label">Posted from<input className="form-input" type="date" value={draft.postedFrom} onChange={(e) => setDraft({ ...draft, postedFrom: e.target.value })}/></label>
        <label className="form-label">Posted until<input className="form-input" type="date" value={draft.postedUntil} onChange={(e) => setDraft({ ...draft, postedUntil: e.target.value })}/></label>
      </div>
      <div className="flex justify-between gap-3 border-t border-slate-100 pt-4"><button className="btn-secondary" onClick={() => setDraft(emptyFilters)}>Reset</button><button className="btn-primary" onClick={() => onApply(draft)}>Apply filters</button></div>
    </div>
  </Modal>;
}

function NewPostModal({ cities, defaultCity, onClose, onCreate }: {
  cities: string[]; defaultCity: string; onClose: () => void; onCreate: (input: CreateDeliveryInput) => Promise<void>;
}) {
  const [form, setForm] = useState<CreateDeliveryInput>({
    title: "", description: "", post_type: "pickup", product_category: "other",
    offered_price: 0, pickup_city: defaultCity, pickup_address: "",
    destination_city: defaultCity, destination_address: "",
    available_from: new Date().toISOString().slice(0, 10),
    available_until: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
  });
  const [error, setError] = useState("");
  const update = <K extends keyof CreateDeliveryInput,>(key: K, value: CreateDeliveryInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.pickup_address.trim() || !form.destination_address.trim() || form.offered_price <= 0) {
      setError("Add a title, both addresses and an offer greater than €0.");
      return;
    }
    if (form.available_until < form.available_from) {
      setError("The end date must be on or after the start date.");
      return;
    }
    await onCreate(form);
  }
  return <Modal title="Create delivery request" onClose={onClose} wide>
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="form-label sm:col-span-2">Request title<input className="form-input" maxLength={100} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="What needs to be delivered?"/></label>
        <label className="form-label">Post type<select className="form-input" value={form.post_type} onChange={(e) => update("post_type", e.target.value as CreateDeliveryInput["post_type"])}><option value="pickup">Pick up</option><option value="deliver">Deliver</option></select></label>
        <label className="form-label">Product category<select className="form-input" value={form.product_category} onChange={(e) => update("product_category", e.target.value as ProductCategory)}>{["food", "electronics", "furniture", "clothing", "books", "other"].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
        <label className="form-label sm:col-span-2">Description<textarea className="form-input min-h-24 resize-y" maxLength={200} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Add pickup details, size or other useful information."/></label>
        <label className="form-label">Pickup city<select className="form-input" value={form.pickup_city} onChange={(e) => update("pickup_city", e.target.value)}>{cities.map((name) => <option key={name}>{name}</option>)}</select></label>
        <label className="form-label">Pickup address<input className="form-input" maxLength={100} value={form.pickup_address} onChange={(e) => update("pickup_address", e.target.value)}/></label>
        <label className="form-label">Destination city<select className="form-input" value={form.destination_city} onChange={(e) => update("destination_city", e.target.value)}>{cities.map((name) => <option key={name}>{name}</option>)}</select></label>
        <label className="form-label">Destination address<input className="form-input" maxLength={100} value={form.destination_address} onChange={(e) => update("destination_address", e.target.value)}/></label>
        <label className="form-label">Offered price (€)<input className="form-input" type="number" min="0.01" step="0.01" value={form.offered_price} onChange={(e) => update("offered_price", Number(e.target.value))}/></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="form-label">Available from<input className="form-input" type="date" value={form.available_from} onChange={(e) => update("available_from", e.target.value)}/></label>
          <label className="form-label">Available until<input className="form-input" type="date" value={form.available_until} onChange={(e) => update("available_until", e.target.value)}/></label>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary">Publish request</button></div>
    </form>
  </Modal>;
}
