import React, { useEffect, useState, useCallback } from "react";
import {
  Coins, Plus, Check, X, Users, Trash2, LogOut, Sparkles,
  CheckCircle2, Clock, Wallet, Copy, Star, Heart, Zap, History, Hourglass, Gift
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import api, { formatApiErrorDetail, formatMoney } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";

const CRAYON_COLORS = ["#EF4444", "#FB923C", "#FACC15", "#22C55E", "#3B82F6", "#A855F7", "#EC4899"];

export default function ParentDashboard() {
  const { user, logout } = useAuth();
  const [kids, setKids] = useState([]);
  const [chores, setChores] = useState([]);
  const [cashouts, setCashouts] = useState([]);
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({ kids_count: 0, pending_chore_approvals: 0, pending_cashouts: 0, pending_goal_payouts: 0, pending_payments: 0, total_balance: 0 });

  const fetchAll = useCallback(async (silent = false) => {
    try {
      const [k, c, co, g, s] = await Promise.all([
        api.get("/kids"),
        api.get("/chores"),
        api.get("/cashouts"),
        api.get("/goals"),
        api.get("/family/summary"),
      ]);
      setKids(k.data);
      setChores(c.data);
      setCashouts(co.data);
      setGoals(g.data);
      setSummary(s.data);
    } catch (err) {
      if (!silent) toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    // Live polling so new requests from kids show up automatically
    const id = setInterval(() => fetchAll(true), 15000);
    return () => clearInterval(id);
  }, [fetchAll]);

  const copyFamilyCode = () => {
    navigator.clipboard.writeText(user.family_id);
    toast.success("Family code copied!");
  };

  return (
    <div className="min-h-screen paper-bg relative">
      <Doodle className="top-24 right-10 text-yellow-400 sticker-r3" size={24}><Star /></Doodle>
      <Doodle className="top-1/2 left-6 text-pink-400 sticker-l3" size={28}><Heart /></Doodle>
      <Doodle className="bottom-32 right-20 text-purple-400 sticker" size={24}><Zap /></Doodle>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur border-b-[3px] border-gray-900 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-yellow-300 border-[3px] border-gray-900 flex items-center justify-center shadow-[3px_3px_0_0_#1F2937] sticker">
              <Coins className="w-5 h-5 text-gray-900" />
            </div>
            <div>
              <div className="font-heading text-2xl text-gray-900 leading-none">Choreo</div>
              <div className="font-hand text-xs text-gray-600">parent dashboard</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={copyFamilyCode}
              className="hidden sm:flex crayon-pill bg-yellow-100 text-xs font-mono"
              data-testid="copy-family-code-btn"
              title="Share this with your kids so they can log in"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-heading text-xs">Family code:</span>
              <span className="font-mono">{user.family_id.slice(0, 8)}…</span>
            </button>
            <div className="font-hand text-base text-gray-700 hidden sm:block">Hi, <span className="font-heading">{user.name}</span></div>
            <button onClick={logout} className="crayon-pill bg-white text-sm" data-testid="logout-btn">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8 relative">
        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Kids" value={summary.kids_count} icon={<Users className="w-5 h-5" />} color="bg-blue-200" tilt="sticker" testId="stat-kids" />
          <StatCard label="Approvals waiting" value={summary.pending_chore_approvals} icon={<Clock className="w-5 h-5" />} color="bg-orange-200" tilt="sticker-r" testId="stat-approvals" />
          <StatCard label="Payments to send" value={summary.pending_payments || 0} icon={<Wallet className="w-5 h-5" />} color="bg-pink-200" tilt="sticker-l3" testId="stat-cashouts" />
          <StatCard label="Total in allowances" value={formatMoney(summary.total_balance)} icon={<Coins className="w-5 h-5" />} color="bg-green-200" tilt="sticker-r3" testId="stat-balance" />
        </section>

        <Tabs defaultValue="kids" className="w-full">
          <TabsList className="bg-white border-[2.5px] border-gray-900 p-1 rounded-full shadow-[3px_3px_0_0_#1F2937] inline-flex flex-wrap h-auto">
            <TabsTrigger value="kids" className="rounded-full font-heading data-[state=active]:bg-blue-500 data-[state=active]:text-white" data-testid="tab-kids">Kids</TabsTrigger>
            <TabsTrigger value="chores" className="rounded-full font-heading data-[state=active]:bg-purple-500 data-[state=active]:text-white" data-testid="tab-chores">Chores</TabsTrigger>
            <TabsTrigger value="approvals" className="rounded-full font-heading data-[state=active]:bg-orange-500 data-[state=active]:text-white" data-testid="tab-approvals">
              Approvals
              {summary.pending_chore_approvals > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-xs bg-amber-300 border border-gray-900 rounded-full font-bold">{summary.pending_chore_approvals}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="payments" className="rounded-full font-heading data-[state=active]:bg-pink-500 data-[state=active]:text-white" data-testid="tab-cashout-requests">
              Payments
              {summary.pending_payments > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-xs bg-rose-300 border border-gray-900 rounded-full font-bold">{summary.pending_payments}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="history" className="rounded-full font-heading data-[state=active]:bg-emerald-500 data-[state=active]:text-white" data-testid="tab-history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="kids" className="mt-6">
            <KidsSection kids={kids} onChange={fetchAll} />
          </TabsContent>
          <TabsContent value="chores" className="mt-6">
            <ChoresSection kids={kids} chores={chores} onChange={fetchAll} />
          </TabsContent>
          <TabsContent value="approvals" className="mt-6">
            <ApprovalsSection chores={chores} kids={kids} onChange={fetchAll} />
          </TabsContent>
          <TabsContent value="payments" className="mt-6">
            <PaymentsSection cashouts={cashouts} goals={goals} kids={kids} onChange={fetchAll} />
          </TabsContent>
          <TabsContent value="history" className="mt-6">
            <HistorySection />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon, color, tilt, testId }) {
  return (
    <div className={`crayon-card ${color} ${tilt}`} data-testid={testId}>
      <div className="flex items-start justify-between">
        <div>
          <div className="font-heading text-xs uppercase tracking-wider text-gray-700">{label}</div>
          <div className="font-heading text-4xl mt-1 text-gray-900">{value}</div>
        </div>
        <div className="w-9 h-9 rounded-xl bg-white border-2 border-gray-900 flex items-center justify-center text-gray-900">{icon}</div>
      </div>
    </div>
  );
}

function KidsSection({ kids, onChange }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [color, setColor] = useState(CRAYON_COLORS[4]);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/kids", { name, pin, avatar_color: color });
      toast.success(`Added ${name}!`);
      setOpen(false); setName(""); setPin(""); setColor(CRAYON_COLORS[4]);
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally { setBusy(false); }
  };

  const remove = async (id, n) => {
    if (!confirm(`Remove ${n}? Their chores and goals will also be deleted.`)) return;
    try { await api.delete(`/kids/${id}`); toast.success("Kid removed."); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  const cardColors = ["bg-blue-100", "bg-pink-100", "bg-yellow-100", "bg-green-100", "bg-purple-100", "bg-orange-100"];
  const tilts = ["sticker", "sticker-r", "sticker-l3", "sticker-r3"];

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading text-3xl text-gray-900"><span className="squiggle-purple">Your kids</span></h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="btn-crayon btn-crayon-blue text-sm !py-2.5" data-testid="add-kid-btn">
              <Plus className="w-4 h-4" /> Add kid
            </button>
          </DialogTrigger>
          <CrayonDialog title="Add a kid">
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Name</label>
                <input className="input-crayon" value={name} onChange={(e) => setName(e.target.value)} required data-testid="new-kid-name-input" />
              </div>
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">PIN (4–6 digits)</label>
                <input
                  className="input-crayon"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required minLength={4} maxLength={6}
                  inputMode="numeric"
                  placeholder="1234"
                  data-testid="new-kid-pin-input"
                />
                <p className="font-hand text-sm text-gray-500 mt-1">Your kid will use this to log in.</p>
              </div>
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Avatar color</label>
                <div className="flex gap-2">
                  {CRAYON_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-9 h-9 rounded-full border-[2.5px] border-gray-900 transition ${color === c ? "ring-4 ring-gray-900/20" : ""}`}
                      style={{ backgroundColor: c }}
                      data-testid={`new-kid-color-${c}`}
                    />
                  ))}
                </div>
              </div>
              <DialogFooter>
                <button type="submit" disabled={busy} className="btn-crayon btn-crayon-green" data-testid="save-kid-btn">
                  {busy ? "Saving…" : "Add kid"}
                </button>
              </DialogFooter>
            </form>
          </CrayonDialog>
        </Dialog>
      </div>

      {kids.length === 0 ? (
        <EmptyState text="No kids yet. Add your first kid to get started!" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {kids.map((k, i) => (
            <div key={k.id} className={`crayon-card ${cardColors[i % cardColors.length]} ${tilts[i % tilts.length]}`} data-testid={`kid-card-${k.id}`}>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-heading text-xl border-[3px] border-gray-900 shadow-[3px_3px_0_0_#1F2937]" style={{ backgroundColor: k.avatar_color }}>
                  {k.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-heading text-2xl text-gray-900 truncate">{k.name}</div>
                  <div className="font-hand text-sm text-gray-600">allowance balance</div>
                </div>
                <button
                  onClick={() => remove(k.id, k.name)}
                  className="text-gray-400 hover:text-rose-500 transition"
                  data-testid={`delete-kid-${k.id}`}
                ><Trash2 className="w-4 h-4" /></button>
              </div>
              <div className="mt-3 font-heading text-4xl text-green-700">{formatMoney(k.balance)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChoresSection({ kids, chores, onChange }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [kidId, setKidId] = useState("");
  const [isBonus, setIsBonus] = useState(false);
  const [recurrence, setRecurrence] = useState("daily");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!kidId) { toast.error("Pick a kid"); return; }
    setBusy(true);
    try {
      await api.post("/chores", { title, amount: parseFloat(amount), kid_id: kidId, is_bonus: isBonus, recurrence });
      toast.success("Chore created!");
      setOpen(false); setTitle(""); setAmount(""); setKidId(""); setIsBonus(false); setRecurrence("daily");
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally { setBusy(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this chore?")) return;
    try { await api.delete(`/chores/${id}`); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  const kidName = (id) => kids.find((k) => k.id === id)?.name || "—";
  const statusPill = (s) => {
    const map = {
      assigned: { c: "bg-gray-100", t: "Assigned" },
      submitted: { c: "bg-amber-200", t: "Waiting approval" },
      approved: { c: "bg-green-200", t: "Approved" },
      rejected: { c: "bg-rose-200", t: "Rejected" },
    };
    const v = map[s] || map.assigned;
    return <span className={`crayon-pill ${v.c} text-xs !py-1 !px-2.5`}>{v.t}</span>;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading text-3xl text-gray-900"><span className="squiggle-blue">Chores</span></h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="btn-crayon btn-crayon-purple text-sm !py-2.5" disabled={kids.length === 0} data-testid="add-chore-btn">
              <Plus className="w-4 h-4" /> New chore
            </button>
          </DialogTrigger>
          <CrayonDialog title="Create a chore">
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Title</label>
                <input className="input-crayon" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Make bed" data-testid="new-chore-title-input" />
              </div>
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Amount (USD)</label>
                <input className="input-crayon" type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="0.50" data-testid="new-chore-amount-input" />
              </div>
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Assign to</label>
                <Select value={kidId} onValueChange={setKidId}>
                  <SelectTrigger className="input-crayon !h-auto" data-testid="new-chore-kid-select"><SelectValue placeholder="Pick a kid" /></SelectTrigger>
                  <SelectContent>
                    {kids.map((k) => (<SelectItem key={k.id} value={k.id} data-testid={`new-chore-kid-option-${k.id}`}>{k.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <label className="flex items-center gap-2 font-hand text-base text-gray-700">
                <input type="checkbox" checked={isBonus} onChange={(e) => setIsBonus(e.target.checked)} data-testid="new-chore-bonus-checkbox" className="w-5 h-5" />
                One-time bonus job ✨
              </label>
              {!isBonus && (
                <div>
                  <label className="font-heading text-xs uppercase block mb-1.5">Repeats</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: "daily", label: "Daily", color: "bg-blue-200" },
                      { v: "weekly", label: "Weekly", color: "bg-purple-200" },
                      { v: "monthly", label: "Monthly", color: "bg-pink-200" },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => setRecurrence(opt.v)}
                        className={`py-2 rounded-2xl border-[2.5px] border-gray-900 font-heading text-sm transition ${recurrence === opt.v ? `${opt.color} shadow-[3px_3px_0_0_#1F2937]` : "bg-white"}`}
                        data-testid={`new-chore-recurrence-${opt.v}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <DialogFooter>
                <button type="submit" disabled={busy} className="btn-crayon btn-crayon-green" data-testid="save-chore-btn">{busy ? "…" : "Create chore"}</button>
              </DialogFooter>
            </form>
          </CrayonDialog>
        </Dialog>
      </div>

      {chores.length === 0 ? (
        <EmptyState text={kids.length === 0 ? "Add a kid first, then create chores." : "No chores yet. Start with something simple like 'Make bed = $0.25'."} />
      ) : (
        <div className="space-y-3">
          {chores.map((ch, i) => {
            const colors = ["bg-white", "bg-yellow-50", "bg-blue-50", "bg-pink-50"];
            return (
              <div key={ch.id} className={`crayon-card-soft ${colors[i % colors.length]} flex items-center gap-4`} data-testid={`chore-row-${ch.id}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-heading text-lg text-gray-900">{ch.title}</div>
                    {ch.is_bonus ? (
                      <span className="crayon-pill bg-amber-200 text-xs !py-1 !px-2.5"><Sparkles className="w-3 h-3" />Bonus</span>
                    ) : (
                      <span className="crayon-pill bg-blue-100 text-xs !py-1 !px-2.5">🔁 {ch.recurrence ? ch.recurrence[0].toUpperCase() + ch.recurrence.slice(1) : "Daily"}</span>
                    )}
                    {statusPill(ch.status)}
                  </div>
                  <div className="font-hand text-sm text-gray-600 mt-1">For {kidName(ch.kid_id)}</div>
                </div>
                <div className="font-heading text-xl text-green-700">{formatMoney(ch.amount)}</div>
                <button onClick={() => remove(ch.id)} className="text-gray-300 hover:text-rose-500" data-testid={`delete-chore-${ch.id}`}><Trash2 className="w-4 h-4" /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ApprovalsSection({ chores, kids, onChange }) {
  const pending = chores.filter((c) => c.status === "submitted");
  const kidName = (id) => kids.find((k) => k.id === id)?.name || "—";

  const approve = async (id) => {
    try { await api.patch(`/chores/${id}/approve`); toast.success("Approved & balance credited 💸"); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };
  const reject = async (id) => {
    try { await api.patch(`/chores/${id}/reject`); toast("Sent back."); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  return (
    <div>
      <h2 className="font-heading text-3xl text-gray-900 mb-5"><span className="squiggle-pink">Approval queue</span></h2>
      {pending.length === 0 ? (
        <EmptyState text="Nothing to approve. Way to stay on top of it!" icon={<CheckCircle2 className="w-10 h-10 text-green-500" />} />
      ) : (
        <div className="space-y-3">
          {pending.map((ch, i) => {
            const tilts = ["sticker", "sticker-r", "sticker-l3"];
            return (
              <div key={ch.id} className={`crayon-card bg-amber-50 ${tilts[i % tilts.length]} flex items-center gap-4`} data-testid={`approval-row-${ch.id}`}>
                <div className="flex-1 min-w-0">
                  <div className="font-heading text-lg text-gray-900">{ch.title}</div>
                  <div className="font-hand text-sm text-gray-600">{kidName(ch.kid_id)} • {formatMoney(ch.amount)}</div>
                </div>
                <button onClick={() => reject(ch.id)} className="crayon-pill bg-white text-sm" data-testid={`reject-chore-${ch.id}`}><X className="w-4 h-4" />Reject</button>
                <button onClick={() => approve(ch.id)} className="btn-crayon btn-crayon-green text-sm !py-2 !px-4" data-testid={`approve-chore-${ch.id}`}><Check className="w-4 h-4" />Approve</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PaymentsSection({ cashouts, goals, kids, onChange }) {
  const kidName = (id) => kids.find((k) => k.id === id)?.name || "—";

  const pendingCashouts = cashouts.filter((c) => c.status === "pending");
  const approvedCashouts = cashouts.filter((c) => c.status === "approved");
  const pendingGoals = goals.filter((g) => g.achieved && (g.payout_status || "none") === "pending");
  const approvedGoals = goals.filter((g) => (g.payout_status || "none") === "approved");

  const approveCashout = async (id) => {
    try { await api.patch(`/cashouts/${id}/approve`); toast.success("Approved — tell your kid to confirm when they get the money."); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };
  const rejectCashout = async (id) => {
    try { await api.patch(`/cashouts/${id}/reject`); toast("Cashout rejected"); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };
  const approveGoalPayout = async (id) => {
    try { await api.patch(`/goals/${id}/approve-payout`); toast.success("Marked as fulfilled — kid will confirm receipt."); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  const nothingPending = pendingCashouts.length + approvedCashouts.length + pendingGoals.length + approvedGoals.length === 0;

  return (
    <div className="space-y-8">
      <h2 className="font-heading text-3xl text-gray-900"><span className="squiggle-green">Payments</span></h2>

      {nothingPending && <EmptyState text="No payments pending. You're all caught up!" />}

      {/* Pending parent action */}
      {(pendingCashouts.length > 0 || pendingGoals.length > 0) && (
        <div>
          <div className="font-heading text-lg text-gray-700 mb-3">⚡ Needs your action</div>
          <div className="space-y-3">
            {pendingCashouts.map((c, i) => (
              <div key={c.id} className={`crayon-card bg-pink-50 ${["sticker-r", "sticker-l3", "sticker"][i % 3]} flex items-center gap-4 flex-wrap`} data-testid={`cashout-row-${c.id}`}>
                <div className="w-10 h-10 rounded-2xl bg-white border-2 border-gray-900 flex items-center justify-center"><Wallet className="w-5 h-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-heading text-lg text-gray-900">{c.kid_name} wants to cash out</div>
                  {c.note && <div className="font-hand text-sm text-gray-600 mt-1">"{c.note}"</div>}
                </div>
                <div className="font-heading text-xl text-gray-900">{formatMoney(c.amount)}</div>
                <button onClick={() => rejectCashout(c.id)} className="crayon-pill bg-white text-sm" data-testid={`reject-cashout-${c.id}`}>Reject</button>
                <button onClick={() => approveCashout(c.id)} className="btn-crayon btn-crayon-green text-sm !py-2 !px-4" data-testid={`approve-cashout-${c.id}`}>I'll pay</button>
              </div>
            ))}
            {pendingGoals.map((g, i) => (
              <div key={g.id} className={`crayon-card bg-yellow-50 ${["sticker", "sticker-r", "sticker-l3"][i % 3]} flex items-center gap-4 flex-wrap`} data-testid={`goal-payout-row-${g.id}`}>
                <div className="w-10 h-10 rounded-2xl bg-white border-2 border-gray-900 flex items-center justify-center"><Gift className="w-5 h-5 text-amber-600" /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-heading text-lg text-gray-900">{kidName(g.kid_id)} reached a goal! 🎯</div>
                  <div className="font-hand text-sm text-gray-600 mt-1">{g.title}</div>
                </div>
                <div className="font-heading text-xl text-gray-900">{formatMoney(g.target_amount)}</div>
                <button onClick={() => approveGoalPayout(g.id)} className="btn-crayon btn-crayon-green text-sm !py-2 !px-4" data-testid={`approve-goal-payout-${g.id}`}>Mark fulfilled</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Waiting for kid confirmation */}
      {(approvedCashouts.length > 0 || approvedGoals.length > 0) && (
        <div>
          <div className="font-heading text-lg text-gray-700 mb-3 flex items-center gap-2">
            <Hourglass className="w-5 h-5" /> Waiting for kid to confirm
          </div>
          <div className="space-y-2">
            {approvedCashouts.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3 bg-white border-2 border-gray-300 border-dashed rounded-2xl text-sm" data-testid={`waiting-cashout-${c.id}`}>
                <Wallet className="w-4 h-4 text-gray-500" />
                <div className="flex-1">
                  <span className="font-heading">{c.kid_name}</span>
                  <span className="font-hand text-gray-600"> • cashout {formatMoney(c.amount)}</span>
                </div>
                <span className="crayon-pill bg-amber-100 text-xs !py-1 !px-2.5">⏳ Awaiting confirm</span>
              </div>
            ))}
            {approvedGoals.map((g) => (
              <div key={g.id} className="flex items-center gap-3 px-4 py-3 bg-white border-2 border-gray-300 border-dashed rounded-2xl text-sm" data-testid={`waiting-goal-payout-${g.id}`}>
                <Gift className="w-4 h-4 text-amber-600" />
                <div className="flex-1">
                  <span className="font-heading">{kidName(g.kid_id)}</span>
                  <span className="font-hand text-gray-600"> • reward "{g.title}" ({formatMoney(g.target_amount)})</span>
                </div>
                <span className="crayon-pill bg-amber-100 text-xs !py-1 !px-2.5">⏳ Awaiting confirm</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HistorySection() {
  const [events, setEvents] = useState(null);
  useEffect(() => {
    api.get("/history").then(({ data }) => setEvents(data.events || []))
      .catch((err) => toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message));
  }, []);

  if (events === null) return <div className="font-hand text-gray-500">Loading history…</div>;
  if (events.length === 0) return <EmptyState text="No payment history yet. Once chores get approved or cashouts complete, they'll show up here." />;

  return (
    <div>
      <h2 className="font-heading text-3xl text-gray-900 mb-5"><span className="rainbow-underline">Payment history</span></h2>
      <div className="space-y-2" data-testid="history-list">
        {events.map((e) => <HistoryRow key={e.id} ev={e} />)}
      </div>
    </div>
  );
}

function HistoryRow({ ev }) {
  const meta = {
    chore_earned: { color: "bg-emerald-50", border: "border-emerald-300", icon: <Star className="w-4 h-4 text-emerald-600" />, label: "Earned", amountColor: "text-emerald-700", prefix: "+" },
    cashout_paid: { color: "bg-pink-50", border: "border-pink-300", icon: <Wallet className="w-4 h-4 text-pink-600" />, label: "Cashed out", amountColor: "text-rose-700", prefix: "-" },
    goal_paid: { color: "bg-amber-50", border: "border-amber-300", icon: <Gift className="w-4 h-4 text-amber-600" />, label: "Goal reward", amountColor: "text-amber-700", prefix: "🎯" },
  };
  const m = meta[ev.type] || meta.chore_earned;
  const date = ev.date ? new Date(ev.date).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${m.color} border-2 ${m.border} rounded-2xl`} data-testid={`history-row-${ev.id}`}>
      <div className="w-9 h-9 rounded-full bg-white border-2 border-gray-900 flex items-center justify-center">{m.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="font-heading text-base text-gray-900 truncate">{ev.title}</div>
        <div className="font-hand text-xs text-gray-600">{ev.kid_name} • {m.label} • {date}</div>
      </div>
      <div className={`font-heading text-lg ${m.amountColor}`}>{m.prefix} {formatMoney(ev.amount)}</div>
    </div>
  );
}

function CrayonDialog({ title, children }) {
  return (
    <DialogContent className="crayon-card !border-[3px] !shadow-[6px_6px_0_0_#1F2937] !rounded-3xl">
      <DialogHeader><DialogTitle className="font-heading text-2xl">{title}</DialogTitle></DialogHeader>
      {children}
    </DialogContent>
  );
}

function EmptyState({ text, icon }) {
  return (
    <div className="crayon-card-soft bg-white text-center py-12 sticker">
      <div className="flex justify-center mb-3">{icon || <Sparkles className="w-10 h-10 text-yellow-400" />}</div>
      <div className="font-hand text-lg text-gray-700">{text}</div>
    </div>
  );
}

function Doodle({ className, size, children }) {
  return (
    <div className={`absolute pointer-events-none opacity-50 ${className}`} style={{ width: size, height: size }}>
      {React.cloneElement(children, { className: "w-full h-full", strokeWidth: 2.5 })}
    </div>
  );
}
