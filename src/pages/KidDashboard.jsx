import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  LogOut, Target, Plus, CheckCircle2, Sparkles, Star,
  Wallet, Trophy, PiggyBank, Trash2, Coins, Heart, Zap, Rocket, Gift, Hourglass, History
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "../components/ui/dialog";
import { toast } from "sonner";
import api, { formatApiErrorDetail, formatMoney } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";

const CRAYON_COLORS = ["#EF4444", "#FB923C", "#FACC15", "#22C55E", "#3B82F6", "#A855F7", "#EC4899"];

export default function KidDashboard() {
  const { user, logout } = useAuth();
  const [chores, setChores] = useState([]);
  const [goals, setGoals] = useState([]);
  const [cashouts, setCashouts] = useState([]);
  const [balance, setBalance] = useState(user.balance || 0);

  const load = useCallback(async (silent = false) => {
    try {
      const [c, g, co, me] = await Promise.all([
        api.get("/chores"),
        api.get("/goals"),
        api.get("/cashouts"),
        api.get("/auth/me"),
      ]);
      setChores(c.data);
      setGoals(g.data);
      setCashouts(co.data);
      setBalance(me.data.user.balance);
    } catch (err) {
      if (!silent) toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), 15000);
    return () => clearInterval(id);
  }, [load]);

  const todo = chores.filter((c) => c.status === "assigned" || c.status === "rejected");
  const waiting = chores.filter((c) => c.status === "submitted");
  const done = chores.filter((c) => c.status === "approved");

  // Goal payouts the kid still needs to confirm
  const goalsAwaitingConfirm = goals.filter((g) => g.payout_status === "approved");
  const cashoutsAwaitingConfirm = cashouts.filter((c) => c.status === "approved");
  const moneyOnTheWayCount = goalsAwaitingConfirm.length + cashoutsAwaitingConfirm.length;

  // Active (unachieved) goals — used to gate cashouts
  const activeGoals = goals.filter((g) => !g.achieved);

  return (
    <div className="min-h-screen paper-bg relative">
      {/* Floating doodles */}
      <Doodle className="top-20 right-6 text-yellow-400 sticker-r3 animate-sparkle" size={36}><Star /></Doodle>
      <Doodle className="top-1/3 left-4 text-pink-400 sticker-l3" size={28}><Heart /></Doodle>
      <Doodle className="top-2/3 right-12 text-green-400 sticker" size={32}><Sparkles /></Doodle>
      <Doodle className="bottom-1/4 left-10 text-purple-400 sticker-r" size={32}><Zap /></Doodle>

      <div className="relative">
        {/* Header */}
        <header className="bg-white/70 backdrop-blur border-b-[3px] border-gray-900 sticky top-0 z-30">
          <div className="max-w-4xl mx-auto px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-heading text-xl border-[3px] border-gray-900 shadow-[3px_3px_0_0_#1F2937] sticker"
                style={{ backgroundColor: user.avatar_color || "#3B82F6" }}
                data-testid="kid-avatar"
              >
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div className="font-hand text-sm text-gray-600 leading-none">Hey there,</div>
                <div className="font-heading text-2xl text-gray-900 leading-tight mt-0.5">{user.name}!</div>
              </div>
            </div>
            <button onClick={logout} className="crayon-pill bg-white text-sm" data-testid="kid-logout-btn">
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-5 py-6 space-y-7 pb-20">
          {/* Balance card */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="crayon-card relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #FBBF24 0%, #FB923C 50%, #EC4899 100%)" }}
            data-testid="balance-card"
          >
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/20 rounded-full" />
            <div className="absolute -right-12 top-16 w-24 h-24 bg-white/20 rounded-full" />
            <Doodle className="top-3 left-4 text-white sticker-l3" size={20}><Star /></Doodle>
            <div className="relative">
              <div className="flex items-center gap-2 text-white font-heading text-sm uppercase tracking-wider">
                <Wallet className="w-4 h-4" /> My allowance
              </div>
              <div className="font-heading text-6xl sm:text-7xl text-white mt-2 leading-none" data-testid="balance-amount">
                {formatMoney(balance)}
              </div>
              <div className="mt-5 flex gap-3 flex-wrap">
                <CashoutDialog balance={balance} activeGoals={activeGoals} onChange={load} />
                <GoalDialog onChange={load} />
              </div>
            </div>
          </motion.div>

          {/* Money on the way — kid needs to confirm receipt */}
          {moneyOnTheWayCount > 0 && (
            <section data-testid="money-on-the-way-section">
              <h2 className="font-heading text-3xl text-gray-900 mb-4 flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-amber-300 border-[3px] border-gray-900 flex items-center justify-center shadow-[3px_3px_0_0_#1F2937] sticker-l3">
                  <Hourglass className="w-5 h-5 text-gray-900" />
                </span>
                <span className="squiggle">Money on the way</span>
              </h2>
              <div className="space-y-3">
                {cashoutsAwaitingConfirm.map((c) => <CashoutConfirmCard key={c.id} cashout={c} onChange={load} />)}
                {goalsAwaitingConfirm.map((g) => <GoalConfirmCard key={g.id} goal={g} onChange={load} />)}
              </div>
            </section>
          )}

          {/* Goals */}
          <section data-testid="goals-section">
            <h2 className="font-heading text-3xl text-gray-900 mb-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-pink-300 border-[3px] border-gray-900 flex items-center justify-center shadow-[3px_3px_0_0_#1F2937] sticker">
                <Target className="w-5 h-5 text-gray-900" />
              </span>
              <span className="rainbow-underline">My Goals</span>
            </h2>
            {goals.length === 0 ? (
              <EmptyKid icon={<PiggyBank className="w-12 h-12 text-blue-400" />} text="Set your first savings goal! Maybe a game? A toy? Whatever you're dreaming of." />
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {goals.map((g, i) => <GoalCard key={g.id} goal={g} balance={balance} onChange={load} colorIdx={i} />)}
              </div>
            )}
          </section>

          {/* To-do chores */}
          <section data-testid="todo-section">
            <h2 className="font-heading text-3xl text-gray-900 mb-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-orange-300 border-[3px] border-gray-900 flex items-center justify-center shadow-[3px_3px_0_0_#1F2937] sticker-r">
                <Trophy className="w-5 h-5 text-gray-900" />
              </span>
              <span className="squiggle-blue">Chores to do</span>
            </h2>
            {todo.length === 0 ? (
              <EmptyKid icon={<CheckCircle2 className="w-12 h-12 text-green-500" />} text="All caught up! High five! 🙌" />
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {todo.map((ch, i) => <ChoreCard key={ch.id} chore={ch} onChange={load} action="do" colorIdx={i} />)}
                </AnimatePresence>
              </div>
            )}
          </section>

          {/* Waiting */}
          {waiting.length > 0 && (
            <section data-testid="waiting-section">
              <h2 className="font-heading text-xl text-gray-700 mb-3">Waiting on a grown-up…</h2>
              <div className="space-y-3">
                {waiting.map((ch, i) => <ChoreCard key={ch.id} chore={ch} onChange={load} action="waiting" colorIdx={i + 3} />)}
              </div>
            </section>
          )}

          {/* Payment history */}
          <KidHistorySection />
        </main>
      </div>
    </div>
  );
}

function KidHistorySection() {
  const [events, setEvents] = useState(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      api.get("/history").then(({ data }) => {
        if (!cancelled) setEvents(data.events || []);
      }).catch(() => {});
    };
    load();
    const id = setInterval(load, 15000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  if (!events || events.length === 0) return null;

  const meta = {
    chore_earned: { color: "bg-emerald-50", border: "border-emerald-300", icon: "⭐", amountColor: "text-emerald-700", prefix: "+" },
    cashout_paid: { color: "bg-pink-50", border: "border-pink-300", icon: "💵", amountColor: "text-rose-700", prefix: "-" },
    goal_paid: { color: "bg-amber-50", border: "border-amber-300", icon: "🎁", amountColor: "text-amber-700", prefix: "🎯" },
  };

  return (
    <section data-testid="history-section">
      <h2 className="font-heading text-3xl text-gray-900 mb-4 flex items-center gap-3">
        <span className="w-10 h-10 rounded-2xl bg-emerald-300 border-[3px] border-gray-900 flex items-center justify-center shadow-[3px_3px_0_0_#1F2937] sticker-r">
          <History className="w-5 h-5 text-gray-900" />
        </span>
        <span className="rainbow-underline">My history</span>
      </h2>
      <div className="space-y-2">
        {events.slice(0, 15).map((ev) => {
          const m = meta[ev.type] || meta.chore_earned;
          const date = ev.date ? new Date(ev.date).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
          return (
            <div key={ev.id} className={`flex items-center gap-3 px-4 py-3 ${m.color} border-2 ${m.border} rounded-2xl`} data-testid={`kid-history-row-${ev.id}`}>
              <div className="w-9 h-9 rounded-full bg-white border-2 border-gray-900 flex items-center justify-center text-lg">{m.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="font-heading text-base text-gray-900 truncate">{ev.title}</div>
                <div className="font-hand text-xs text-gray-600">{date}</div>
              </div>
              <div className={`font-heading text-lg ${m.amountColor}`}>{m.prefix} {formatMoney(ev.amount)}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CashoutConfirmCard({ cashout, onChange }) {
  const confirm = async () => {
    try {
      await api.patch(`/cashouts/${cashout.id}/confirm`);
      toast.success("Confirmed — nice! 💸");
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, colors: CRAYON_COLORS });
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  };
  return (
    <div className="crayon-card bg-amber-50 sticker-r flex items-center gap-4 flex-wrap" data-testid={`cashout-confirm-card-${cashout.id}`}>
      <div className="w-12 h-12 rounded-2xl bg-white border-[2.5px] border-gray-900 flex items-center justify-center">
        <Wallet className="w-6 h-6 text-pink-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-heading text-lg text-gray-900">Parent approved your cashout!</div>
        <div className="font-hand text-sm text-gray-600">{formatMoney(cashout.amount)} {cashout.note ? `• "${cashout.note}"` : ""}</div>
      </div>
      <button onClick={confirm} className="btn-crayon btn-crayon-green text-sm !py-2.5 !px-5" data-testid={`confirm-cashout-${cashout.id}`}>
        I got the cash! 💵
      </button>
    </div>
  );
}

function GoalConfirmCard({ goal, onChange }) {
  const confirm = async () => {
    try {
      await api.patch(`/goals/${goal.id}/confirm-paid`);
      toast.success("Awesome — enjoy your reward!");
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 }, colors: CRAYON_COLORS });
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  };
  return (
    <div className="crayon-card bg-yellow-50 sticker-l3 flex items-center gap-4 flex-wrap" data-testid={`goal-confirm-card-${goal.id}`}>
      <div className="w-12 h-12 rounded-2xl bg-white border-[2.5px] border-gray-900 flex items-center justify-center">
        <Gift className="w-6 h-6 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-heading text-lg text-gray-900">Your reward is on the way!</div>
        <div className="font-hand text-sm text-gray-600">{goal.title} • {formatMoney(goal.target_amount)}</div>
      </div>
      <button onClick={confirm} className="btn-crayon btn-crayon-green text-sm !py-2.5 !px-5" data-testid={`confirm-goal-${goal.id}`}>
        I got it! 🎁
      </button>
    </div>
  );
}

function ChoreCard({ chore, onChange, action, colorIdx = 0 }) {
  const colors = ["bg-yellow-100", "bg-pink-100", "bg-blue-100", "bg-green-100", "bg-orange-100", "bg-purple-100"];
  const tilts = ["sticker", "sticker-r", "", "sticker-l3", "sticker-r3", ""];
  const bg = colors[colorIdx % colors.length];
  const tilt = tilts[colorIdx % tilts.length];

  const submit = async () => {
    try {
      await api.patch(`/chores/${chore.id}/submit`);
      toast.success("Sent for approval! 🎉");
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 }, colors: CRAYON_COLORS });
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className={`crayon-card ${bg} ${tilt} flex items-center gap-4`}
      data-testid={`chore-card-${chore.id}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-white border-[2.5px] border-gray-900 flex items-center justify-center flex-shrink-0">
        {chore.is_bonus ? <Sparkles className="w-6 h-6 text-amber-500" /> : <Trophy className="w-6 h-6 text-gray-700" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-heading text-xl text-gray-900 truncate">{chore.title}</div>
        <div className="flex items-center gap-2 flex-wrap mt-0.5">
          <div className="font-heading text-green-600">{formatMoney(chore.amount)}</div>
          {chore.is_bonus ? (
            <span className="font-hand text-sm text-amber-600">✨ Bonus</span>
          ) : chore.recurrence ? (
            <span className="font-hand text-sm text-blue-600">🔁 {chore.recurrence[0].toUpperCase() + chore.recurrence.slice(1)}</span>
          ) : null}
        </div>
        {chore.status === "rejected" && <div className="font-hand text-sm text-rose-500 mt-0.5">Not quite — try again!</div>}
      </div>
      {action === "do" ? (
        <button onClick={submit} className="btn-crayon btn-crayon-green text-sm !py-2.5 !px-4" data-testid={`mark-done-${chore.id}`}>
          I did it!
        </button>
      ) : (
        <div className="crayon-pill bg-amber-200 text-xs">⏳ Waiting</div>
      )}
    </motion.div>
  );
}

function GoalCard({ goal, balance, onChange, colorIdx = 0 }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const pct = Math.min(100, (goal.saved_amount / goal.target_amount) * 100);
  const remaining = Math.max(0, goal.target_amount - goal.saved_amount);

  const palettes = [
    { bg: "bg-pink-100", fill: "linear-gradient(90deg, #EC4899, #A855F7)", tilt: "sticker" },
    { bg: "bg-yellow-100", fill: "linear-gradient(90deg, #FACC15, #FB923C)", tilt: "sticker-r" },
    { bg: "bg-green-100", fill: "linear-gradient(90deg, #22C55E, #14B8A6)", tilt: "sticker-l3" },
    { bg: "bg-blue-100", fill: "linear-gradient(90deg, #3B82F6, #A855F7)", tilt: "sticker-r3" },
  ];
  const p = palettes[colorIdx % palettes.length];
  const fillStyle = goal.achieved ? "linear-gradient(90deg, #22C55E, #14B8A6)" : p.fill;

  const allocate = async (e) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    try {
      const { data } = await api.patch(`/goals/${goal.id}/allocate`, { amount: amt });
      toast.success(`Saved ${formatMoney(amt)}!`);
      setOpen(false); setAmount("");
      if (data.achieved && !goal.achieved) {
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }, colors: CRAYON_COLORS });
        setTimeout(() => toast.success("🎉 GOAL REACHED!"), 200);
      }
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this goal? Saved money will go back to your allowance.")) return;
    try { await api.delete(`/goals/${goal.id}`); onChange(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  return (
    <div className={`crayon-card ${p.bg} ${p.tilt}`} data-testid={`goal-card-${goal.id}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="font-heading text-2xl text-gray-900">{goal.title}</div>
        <button onClick={remove} className="text-gray-400 hover:text-rose-600" data-testid={`delete-goal-${goal.id}`}>
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <div className="flex items-baseline gap-1.5 mb-3">
        <span className="font-heading text-3xl text-gray-900">{formatMoney(goal.saved_amount)}</span>
        <span className="font-hand text-gray-600">of {formatMoney(goal.target_amount)}</span>
      </div>

      <div className="crayon-progress" data-testid={`goal-progress-${goal.id}`}>
        <motion.div
          className="crayon-progress-fill"
          style={{ background: fillStyle }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </div>

      <div className="mt-3 font-hand text-base text-gray-700">
        {goal.payout_status === "paid" ? "🎉 Reward received — enjoy it!" :
         goal.payout_status === "approved" ? "📦 Your reward is on the way!" :
         goal.payout_status === "pending" ? "🏆 You did it! Waiting on a grown-up to fulfill it." :
         goal.achieved ? "🏆 You did it!" :
         remaining <= 0 ? "Goal reached!" : `Only ${formatMoney(remaining)} to go!`}
      </div>

      {!goal.achieved && balance > 0 && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="btn-crayon btn-crayon-blue mt-4 w-full !py-2.5 text-sm" data-testid={`add-to-goal-${goal.id}`}>
              <PiggyBank className="w-4 h-4" /> Save toward goal
            </button>
          </DialogTrigger>
          <DialogContent className="crayon-card !border-[3px] !shadow-[6px_6px_0_0_#1F2937] !rounded-3xl">
            <DialogHeader><DialogTitle className="font-heading text-2xl">Save toward {goal.title}</DialogTitle></DialogHeader>
            <form onSubmit={allocate} className="space-y-4">
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">You have {formatMoney(balance)}</label>
                <input
                  className="input-crayon"
                  type="number" step="0.01" min="0.01" max={Math.min(balance, remaining)}
                  value={amount} onChange={(e) => setAmount(e.target.value)} required
                  placeholder="0.50"
                  data-testid={`allocate-amount-input-${goal.id}`}
                />
              </div>
              <DialogFooter>
                <button type="submit" className="btn-crayon btn-crayon-green" data-testid={`confirm-allocate-${goal.id}`}>Save it!</button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function GoalDialog({ onChange }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/goals", { title, target_amount: parseFloat(target) });
      toast.success("Goal created!");
      setOpen(false); setTitle(""); setTarget("");
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="crayon-pill bg-white text-sm !py-2" data-testid="open-new-goal-btn">
          <Plus className="w-4 h-4" /> New goal
        </button>
      </DialogTrigger>
      <DialogContent className="crayon-card !border-[3px] !shadow-[6px_6px_0_0_#1F2937] !rounded-3xl">
        <DialogHeader><DialogTitle className="font-heading text-2xl">What are you saving for?</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="font-heading text-xs uppercase block mb-1.5">Goal name</label>
            <input className="input-crayon" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Nintendo game" data-testid="new-goal-title-input" />
          </div>
          <div>
            <label className="font-heading text-xs uppercase block mb-1.5">How much does it cost?</label>
            <input className="input-crayon" type="number" step="0.01" min="0.01" value={target} onChange={(e) => setTarget(e.target.value)} required placeholder="60.00" data-testid="new-goal-amount-input" />
          </div>
          <DialogFooter>
            <button type="submit" className="btn-crayon btn-crayon-blue" data-testid="save-goal-btn">Create goal</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CashoutDialog({ balance, activeGoals = [], onChange }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("warn"); // 'warn' | 'form'  — only matters when activeGoals exist
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  // Pick the closest-to-finish active goal as the "what you're saving for" hint
  const hintGoal = activeGoals
    .slice()
    .sort((a, b) => (b.saved_amount / b.target_amount) - (a.saved_amount / a.target_amount))[0];
  const remaining = hintGoal ? Math.max(0, hintGoal.target_amount - hintGoal.saved_amount) : 0;

  const handleOpen = (v) => {
    setOpen(v);
    if (v) {
      setStep(activeGoals.length > 0 ? "warn" : "form");
      setAmount("");
      setNote("");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/cashouts", { amount: parseFloat(amount), note: note || null });
      toast.success("Request sent! Your parent will get back to you 💌");
      setOpen(false); setAmount(""); setNote("");
      onChange();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <button className="crayon-pill bg-white text-sm !py-2" disabled={balance <= 0} data-testid="open-cashout-btn">
          <Wallet className="w-4 h-4" /> Cash out
        </button>
      </DialogTrigger>
      <DialogContent className="crayon-card !border-[3px] !shadow-[6px_6px_0_0_#1F2937] !rounded-3xl">
        {step === "warn" && hintGoal ? (
          <div className="space-y-4" data-testid="cashout-warn">
            <DialogHeader>
              <DialogTitle className="font-heading text-2xl">Hold on a sec! 🎯</DialogTitle>
            </DialogHeader>
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4">
              <div className="font-hand text-base text-gray-800">
                You're saving for <span className="font-heading text-amber-700">{hintGoal.title}</span> — only{" "}
                <span className="font-heading text-emerald-700">{formatMoney(remaining)}</span> to go!
              </div>
              <div className="font-hand text-sm text-gray-600 mt-2">
                Cashing out will use money from your allowance instead.
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn-crayon btn-crayon-green flex-1"
                data-testid="keep-saving-btn"
              >
                Keep saving 💪
              </button>
              <button
                type="button"
                onClick={() => setStep("form")}
                className="btn-crayon btn-crayon-white flex-1 text-sm"
                data-testid="request-early-cashout-btn"
              >
                Request early cashout
              </button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader><DialogTitle className="font-heading text-2xl">Request cash from a parent</DialogTitle></DialogHeader>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Amount (you have {formatMoney(balance)})</label>
                <input className="input-crayon" type="number" step="0.01" min="0.01" max={balance} value={amount} onChange={(e) => setAmount(e.target.value)} required data-testid="cashout-amount-input" />
              </div>
              <div>
                <label className="font-heading text-xs uppercase block mb-1.5">Why? (optional)</label>
                <input className="input-crayon" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Buying a snack" data-testid="cashout-note-input" />
              </div>
              <DialogFooter>
                <button type="submit" className="btn-crayon btn-crayon-pink" data-testid="send-cashout-btn">Send request</button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EmptyKid({ icon, text }) {
  return (
    <div className="crayon-card-soft bg-white text-center py-10 sticker">
      <div className="flex justify-center mb-3">{icon}</div>
      <div className="font-hand text-lg text-gray-700">{text}</div>
    </div>
  );
}

function Doodle({ className, size, children }) {
  return (
    <div className={`absolute pointer-events-none opacity-60 ${className}`} style={{ width: size, height: size }}>
      {React.cloneElement(children, { className: "w-full h-full", strokeWidth: 2.5 })}
    </div>
  );
}
