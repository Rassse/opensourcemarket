import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { deliveryService } from "../services/deliveryService";
import { useApp } from "../services/AppContext";

export function Login() {
  const [username, setUsername] = useState("courier_mika");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setUser } = useApp();
  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Enter a username and password to continue.");
      return;
    }
    // Demo only: this does not validate credentials. Real authentication belongs
    // on the backend; never compare or store plaintext passwords in this app.
    setUser(await deliveryService.signIn(username.trim()));
    navigate("/feed");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center justify-center gap-3 text-xl font-extrabold">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-400"><Package/></span>
          Open Courier Service
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9">
          <h1 className="text-2xl font-extrabold">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to browse delivery requests.</p>
          <label className="form-label mt-7">Username<input className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username"/></label>
          <label className="form-label mt-4">Password<input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password"/></label>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="btn-primary mt-6 w-full justify-center">Sign in</button>
          <p className="mt-5 text-center text-sm text-slate-500">New to OCS? <Link className="font-semibold text-amber-700 hover:underline" to="/register">Create an account</Link></p>
          <p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">Demo mode: any non-empty password works. Authentication will be connected to the REST API later.</p>
        </form>
      </div>
    </div>
  );
}