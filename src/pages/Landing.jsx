import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Coins, Sparkles, PiggyBank, Target, Star, Heart, Zap } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { formatApiErrorDetail } from "../lib/api";
import api from "../lib/api";

const REMEMBER_FAMILY_KEY = "choreo_remembered_family";
const REMEMBER_KID_KEY = "choreo_remembered_kid_id";

export default function Landing() {
  const { loginParent, registerParent, loginKid } = useAuth();
  const [mode, setMode] = useState("login");
  const [pName, setPName] = useState("");
  const [pEmail, setPEmail] = useState("");
  const [pPwd, setPPwd] = useState("");
  const [busy, setBusy] = useState(false);

  const [familyCode, setFamilyCode] = useState("");
  const [kidOptions, setKidOptions] = useState([]);
  const [selectedKidId, setSelectedKidId] = useState("");
  const [pin, setPin] = useState("");
  const [rememberedFamily, setRememberedFamily] = useState(false);

  // On mount: if we remembered a family on this device, auto-load the kid picker
  useEffect(() => {
    const savedFamily = localStorage.getItem(REMEMBER_FAMILY_KEY);
    const savedKidId = localStorage.getItem(REMEMBER_KID_KEY);
    if (savedFamily) {
      setRememberedFamily(true);
      setFamilyCode(savedFamily);
      api.get("/auth/kid-options", { params: { family_code: savedFamily } })
        .then(({ data }) => {
          if (data.kids && data.kids.length > 0) {
            setKidOptions(data.kids);
            if (savedKidId && data.kids.find((k) => k.id === savedKidId)) {
              setSelectedKidId(savedKidId);
            }
          } else {
            // Family disappeared — clear it
            localStorage.removeItem(REMEMBER_FAMILY_KEY);
            localStorage.removeItem(REMEMBER_KID_KEY);
            setRememberedFamily(false);
          }
        })
        .catch(() => { /* silent — user can retry */ });
    }
  }, []);

  const submitParent = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") {
        await loginParent(pEmail, pPwd);
        toast.success("Welcome back!");
      } else {
        await registerParent(pName, pEmail, pPwd);
        toast.success("Family created!");
      }
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  };

  const fetchKids = async (e) => {
    e.preventDefault();
    if (!familyCode.trim()) return;
    setBusy(true);
    try {
      const code = familyCode.trim();
      const { data } = await api.get("/auth/kid-options", { params: { family_code: code } });
      if (!data.kids || data.kids.length === 0) toast.error("No kids found for that family code.");
      else {
        localStorage.setItem(REMEMBER_FAMILY_KEY, code);
        setRememberedFamily(true);
      }
      setKidOptions(data.kids || []);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally { setBusy(false); }
  };

  const submitKid = async (e) => {
    e.preventDefault();
    if (!selectedKidId || !pin) return;
    setBusy(true);
    try {
      await loginKid(selectedKidId, pin);
      localStorage.setItem(REMEMBER_KID_KEY, selectedKidId);
      toast.success("Let's go!");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally { setBusy(false); }
  };

  const switchFamily = () => {
    localStorage.removeItem(REMEMBER_FAMILY_KEY);
    localStorage.removeItem(REMEMBER_KID_KEY);
    setRememberedFamily(false);
    setKidOptions([]);
    setSelectedKidId("");
    setPin("");
    setFamilyCode("");
  };

  return (
    <div className="min-h-screen paper-bg relative overflow-hidden">
      {/* Floating crayon doodles */}
      <Doodle className="top-12 left-8 text-red-500 sticker" size={40}><Star /></Doodle>
      <Doodle className="top-32 right-16 text-purple-500 sticker-r3" size={32}><Sparkles /></Doodle>
      <Doodle className="bottom-24 left-20 text-green-500 sticker-l3" size={36}><Heart /></Doodle>
      <Doodle className="top-1/2 right-8 text-yellow-500 sticker" size={28}><Zap /></Doodle>
      <Doodle className="bottom-12 right-1/3 text-pink-500 sticker-r3" size={28}><Star /></Doodle>

      <div className="relative max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3" data-testid="brand-logo">
            <div className="w-12 h-12 rounded-2xl bg-yellow-300 border-[3px] border-gray-900 flex items-center justify-center shadow-[4px_4px_0_0_#1F2937] sticker">
              <Coins className="w-6 h-6 text-gray-900" />
            </div>
            <div>
              <div className="font-heading text-3xl text-gray-900 leading-none">Choreo</div>
              <div className="font-hand text-sm text-gray-600 mt-0.5">chores → cash → dreams</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-10 items-center">
          {/* Pitch */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3"
          >
            <div className="inline-block crayon-pill bg-pink-300 mb-5 sticker">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm">Family money skills, made fun!</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-heading leading-[1.05] text-gray-900">
              Turn chores into <span className="text-blue-500 squiggle">allowance</span><br/>
              and dreams into <span className="text-green-600 squiggle-pink">savings</span>.
            </h1>

            <p className="mt-6 text-xl font-hand text-gray-700 max-w-xl">
              Parents assign chores. Kids earn real money. Watch the progress bar fill up as they save for something they actually want.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
              <Crayon icon={<Star />} title="Chores" color="bg-orange-300" tilt="sticker" />
              <Crayon icon={<PiggyBank />} title="Allowance" color="bg-green-300" tilt="sticker-r" />
              <Crayon icon={<Target />} title="Goals" color="bg-purple-300" tilt="sticker-l3" />
            </div>
          </motion.div>

          {/* Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="crayon-card bg-white p-6 sticker-r" data-testid="auth-card">
              <Tabs defaultValue="parent" className="w-full">
                <TabsList className="grid grid-cols-2 w-full rounded-full bg-yellow-100 border-[2.5px] border-gray-900 p-1 h-12 shadow-[3px_3px_0_0_#1F2937]">
                  <TabsTrigger
                    value="parent"
                    className="rounded-full data-[state=active]:bg-purple-500 data-[state=active]:text-white data-[state=active]:shadow-none text-gray-700 font-heading text-base"
                    data-testid="tab-parent"
                  >
                    I'm a Parent
                  </TabsTrigger>
                  <TabsTrigger
                    value="kid"
                    className="rounded-full data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-none text-gray-700 font-heading text-base"
                    data-testid="tab-kid"
                  >
                    I'm a Kid
                  </TabsTrigger>
                </TabsList>

                {/* Parent */}
                <TabsContent value="parent" className="mt-6">
                  <div className="flex gap-2 mb-5">
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className={`flex-1 py-2 rounded-full text-sm font-heading transition border-2 ${mode === "login" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-300"}`}
                      data-testid="parent-mode-login"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("register")}
                      className={`flex-1 py-2 rounded-full text-sm font-heading transition border-2 ${mode === "register" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-300"}`}
                      data-testid="parent-mode-register"
                    >
                      Sign up
                    </button>
                  </div>

                  <form onSubmit={submitParent} className="space-y-3">
                    {mode === "register" && (
                      <Field label="Your name">
                        <input
                          className="input-crayon"
                          value={pName}
                          onChange={(e) => setPName(e.target.value)}
                          required
                          placeholder="Sam Parent"
                          data-testid="parent-name-input"
                        />
                      </Field>
                    )}
                    <Field label="Email">
                      <input
                        type="email"
                        className="input-crayon"
                        value={pEmail}
                        onChange={(e) => setPEmail(e.target.value)}
                        required
                        placeholder="you@family.com"
                        data-testid="parent-email-input"
                      />
                    </Field>
                    <Field label="Password">
                      <input
                        type="password"
                        className="input-crayon"
                        value={pPwd}
                        onChange={(e) => setPPwd(e.target.value)}
                        required
                        minLength={6}
                        placeholder="••••••••"
                        data-testid="parent-password-input"
                      />
                    </Field>
                    <button
                      type="submit"
                      disabled={busy}
                      className="btn-crayon btn-crayon-purple w-full mt-2"
                      data-testid="parent-submit-btn"
                    >
                      {busy ? "Please wait…" : mode === "login" ? "Log in to my family" : "Create my family"}
                    </button>
                  </form>
                </TabsContent>

                {/* Kid */}
                <TabsContent value="kid" className="mt-6">
                  {kidOptions.length === 0 ? (
                    <form onSubmit={fetchKids} className="space-y-4">
                      <Field label="Ask a grown-up for the Family Code">
                        <input
                          className="input-crayon"
                          value={familyCode}
                          onChange={(e) => setFamilyCode(e.target.value)}
                          placeholder="paste family code here"
                          required
                          data-testid="kid-family-code-input"
                        />
                        <p className="font-hand text-sm text-gray-500 mt-1.5">A parent can find this in their dashboard ✨</p>
                      </Field>
                      <button type="submit" disabled={busy} className="btn-crayon btn-crayon-blue w-full" data-testid="kid-find-family-btn">
                        {busy ? "Looking…" : "Find my family →"}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={submitKid} className="space-y-4">
                      {rememberedFamily && (
                        <div className="font-hand text-sm text-emerald-700 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-3 py-2">
                          👋 Welcome back! We remembered your family.
                        </div>
                      )}
                      <div>
                        <label className="font-heading text-sm text-blue-700 block mb-2">WHO'S SIGNING IN?</label>
                        <div className="grid grid-cols-2 gap-2" data-testid="kid-picker">
                          {kidOptions.map((k, i) => {
                            const tilts = ["sticker", "sticker-r", "sticker-l3", "sticker-r3"];
                            return (
                              <button
                                key={k.id}
                                type="button"
                                onClick={() => setSelectedKidId(k.id)}
                                className={`p-3 rounded-2xl border-[2.5px] border-gray-900 font-heading transition-all ${tilts[i % 4]} ${selectedKidId === k.id ? "bg-yellow-200 shadow-[3px_3px_0_0_#1F2937]" : "bg-white shadow-[2px_2px_0_0_#1F2937]"}`}
                                data-testid={`kid-option-${k.id}`}
                              >
                                <div
                                  className="w-10 h-10 rounded-full mx-auto mb-1 flex items-center justify-center text-white font-heading text-lg border-2 border-gray-900"
                                  style={{ backgroundColor: k.avatar_color || "#3B82F6" }}
                                >
                                  {k.name?.[0]?.toUpperCase()}
                                </div>
                                <div className="text-sm text-gray-900">{k.name}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <Field label="Your PIN">
                        <input
                          type="password"
                          inputMode="numeric"
                          pattern="\d*"
                          value={pin}
                          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="****"
                          className="input-crayon text-center text-2xl tracking-[0.5em]"
                          required
                          data-testid="kid-pin-input"
                        />
                      </Field>
                      <button
                        type="submit"
                        disabled={busy || !selectedKidId}
                        className="btn-crayon btn-crayon-green w-full"
                        data-testid="kid-login-submit-btn"
                      >
                        {busy ? "…" : "Let's go!"}
                      </button>
                      <button
                        type="button"
                        onClick={switchFamily}
                        className="font-hand text-sm text-gray-500 underline w-full"
                        data-testid="kid-change-family-btn"
                      >
                        wrong family? start over
                      </button>
                    </form>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="font-heading text-xs uppercase tracking-wider text-gray-700 block mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Crayon({ icon, title, color, tilt }) {
  return (
    <div className={`crayon-card-soft ${color} ${tilt} flex flex-col items-center text-center !p-3`}>
      <div className="w-9 h-9 rounded-full bg-white border-2 border-gray-900 flex items-center justify-center mb-1">
        {React.cloneElement(icon, { className: "w-5 h-5 text-gray-900" })}
      </div>
      <div className="font-heading text-sm text-gray-900">{title}</div>
    </div>
  );
}

function Doodle({ className, size, children }) {
  return (
    <div className={`absolute pointer-events-none opacity-70 ${className}`} style={{ width: size, height: size }}>
      {React.cloneElement(children, { className: "w-full h-full", strokeWidth: 2.5 })}
    </div>
  );
}
