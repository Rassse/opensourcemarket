import { useEffect, useState } from "react";
import { Save, UserRound } from "lucide-react";
import { useApp } from "../services/AppContext";
import { deliveryService } from "../services/deliveryService";
import type { UpdateProfileInput, UserRole } from "../types";
import type { FormEvent } from "react";

export function Settings() {
  const { user, setUser } = useApp();
  const [form, setForm] = useState<UpdateProfileInput>({
    username: user.username, role: user.role, operating_region: user.operating_region,
    current_city: user.current_city, search_radius_km: user.search_radius_km,
  });
  const [saved, setSaved] = useState(false);
  useEffect(() => setForm({
    username: user.username, role: user.role, operating_region: user.operating_region,
    current_city: user.current_city, search_radius_km: user.search_radius_km,
  }), [user]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const updated = await deliveryService.updateUser(form);
    setUser(updated);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }
  return (
    <div className="max-w-3xl space-y-6">
      <div><p className="eyebrow">Account</p><h1 className="page-title">Profile settings</h1><p className="mt-1 text-sm text-slate-500">Manage your public profile and delivery preferences.</p></div>
      <form onSubmit={(e) => void submit(e)} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7 flex items-center gap-4"><div className="grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-700"><UserRound size={27}/></div><div><h2 className="font-bold">{user.username}</h2><p className="text-sm text-slate-500">{user.email}</p></div></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="form-label sm:col-span-2">Username<input className="form-input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required/></label>
          <label className="form-label">Role<select className="form-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}><option value="publisher">Publisher</option><option value="courier">Courier</option><option value="admin">Admin (demo)</option></select></label>
          <label className="form-label">Operating region<select className="form-input" value={form.operating_region} onChange={(e) => setForm({ ...form, operating_region: e.target.value })}><option>Finland</option><option>Sweden</option><option>Spain</option><option>Germany</option></select></label>
          <label className="form-label">Current city<input className="form-input" value={form.current_city} onChange={(e) => setForm({ ...form, current_city: e.target.value })}/></label>
          <label className="form-label">Default search radius<select className="form-input" value={form.search_radius_km} onChange={(e) => setForm({ ...form, search_radius_km: Number(e.target.value) })}>{[5, 10, 25, 50, 100, 250].map((n) => <option key={n} value={n}>{n} km</option>)}</select></label>
        </div>
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-500">Changes are saved in this browser during demo mode.</p>
          <button className="btn-primary"><Save size={16}/>Save changes</button>
        </div>
        {saved && <p role="status" className="mt-4 text-sm font-medium text-emerald-700">Profile updated.</p>}
      </form>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><strong>Backend note:</strong> A user's account role and courier profile should be separate concepts if one account can act as both publisher and courier. See the API contract.</div>
    </div>
  );
}
