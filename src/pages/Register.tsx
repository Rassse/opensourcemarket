import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { useApp } from "../services/AppContext";
import { deliveryService } from "../services/deliveryService";

export function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"publisher" | "courier">("publisher");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setUser } = useApp();
  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !email.trim() || password.length < 6) {
      setError("Enter a username, valid email and password of at least 6 characters.");
      return;
    }
    const current = await deliveryService.getUser();
    const updated = await deliveryService.updateUser({
      username: username.trim(), role, operating_region: current.operating_region,
      current_city: current.current_city, search_radius_km: current.search_radius_km,
    });
    setUser({ ...updated, email });
    navigate("/feed");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center justify-center gap-3 text-xl font-extrabold"><span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-400"><Package/></span>Open Courier Service</div>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9">
          <h1 className="text-2xl font-extrabold">Create account</h1>
          <p className="mt-1 text-sm text-slate-500">One account can publish requests and register as a courier.</p>
          <label className="form-label mt-6">Username<input className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} required/></label>
          <label className="form-label mt-4">Email<input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required/></label>
          <label className="form-label mt-4">Account role<select className="form-input" value={role} onChange={(e) => setRole(e.target.value as typeof role)}><option value="publisher">Publisher</option><option value="courier">Courier</option></select></label>
          <label className="form-label mt-4">Password<input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required/></label>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="btn-primary mt-6 w-full justify-center">Create account</button>
          <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-amber-700 hover:underline">Sign in</Link></p>
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Demo only. Registration is stored locally in this browser, not in a real user database.</p>
        </form>
      </div>
    </div>
  );
}