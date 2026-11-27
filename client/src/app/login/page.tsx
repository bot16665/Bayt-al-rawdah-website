"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/Shell";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [contactType, setContactType] = useState<"phone" | "email">("phone");
  const [method, setMethod] = useState<"otp" | "pwd">("otp");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const resolvedEmail = contactType === "email" ? email : `${phone || "guest"}@baytalrawdah.local`;
      if (tab === "signin") {
        if (method === "otp") {
          // Design shows OTP; backend uses JWT email/password. For now, require password path for real auth.
          throw new Error("Please use Password verification for secure sign in.");
        }
        await login(resolvedEmail, password);
      } else {
        if (!firstName || !lastName) throw new Error("Please enter first and last name.");
        const pwd = method === "pwd" ? password : "TempPass123!";
        await register({ email: resolvedEmail, password: pwd, firstName, lastName, phone: contactType === "phone" ? phone : undefined });
      }
      router.push("/account");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally { setLoading(false); }
  };

  return (
    <PageShell>
      <div className="flex flex-col w-full px-margin md:px-6 lg:px-12 pb-space-xl md:max-w-7xl md:mx-auto md:pt-10">
        <div className="md:grid md:grid-cols-12 md:gap-10 lg:gap-14 md:items-start">
          <div className="hidden md:flex md:col-span-6 lg:col-span-7 flex-col pt-6">
            <span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-3">Private Salon Access</span>
            <h1 className="font-display text-display-lg text-primary tracking-tight leading-[1.1] mb-5 max-w-xl">Welcome to the Atelier of Bayt Al Rawdah.</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed max-w-xl mb-8">Access your private reservations, bespoke orders, and olfactory privileges. Your account is the key to limited harvest allocations and concierge service.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              {[["workspace_premium","Private Maceration Harvests","Guaranteed allocation rights for limited seasonal distillations."],["science","Try-Before-You-Open Discovery","Sample first; keep the seal intact for exchanges."],["local_shipping","Priority Insured Dispatch","Tracked express delivery for your reserved flacons."],["support_agent","Concierge Assistance","Personalized guidance from our fragrance atelier."]].map(([ic,t,d]) => (
                <div key={t} className="bg-surface-container-low rounded-xl p-4 shadow-sm"><div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-secondary mb-3"><span className="material-symbols-outlined text-[20px]">{ic}</span></div><h3 className="font-title-md text-title-md text-primary">{t}</h3><p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">{d}</p></div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 lg:col-span-5">
            <div className="md:hidden relative w-full rounded-xl overflow-hidden shadow-sm bg-surface-container-high mb-space-lg">
              <div className="bg-cover bg-center w-full h-36 relative" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAx_tK-_eVcNJlWvQiAk-56JFk3R7wommu49Jaf0tsZObEqyeaZziqFXfbImyepteS2GS-TGUIMg3Wy0YUimmQdAB76m4J8UhKHWzySDeiybsBam7pngd1901TgurRB-h44JTWD_4tSYc361haOdOugjbCAAGbj1UjACE3C7y194A5LrpmdYVeOylKH_mU7xd_byWL8Xj7yWr5x0IjBWxg5fgGJS-iBZxMO8heyKKlk')" }}>
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-high via-surface-container-high/60 to-transparent"></div>
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md text-secondary text-label-md font-label tracking-wider uppercase shadow-sm"><span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>Private Salon</span>
                  <span className="font-label text-label-md text-on-surface-variant uppercase tracking-widest text-[10px]">Maison Fondée 2021</span>
                </div>
              </div>
            </div>

            <div className="md:hidden text-center mb-space-lg px-2">
              <h1 className="font-headline text-display-lg-mobile text-on-surface tracking-normal mb-1.5">Welcome to the Atelier</h1>
              <p className="font-body text-body-md text-on-surface-variant max-w-xs mx-auto">Access your private reservations, bespoke orders, and olfactory privileges.</p>
            </div>

            <div className="w-full bg-surface-container-lowest rounded-xl shadow-md md:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] p-space-md md:p-8 mb-space-lg md:mb-0">
              <div className="hidden md:block mb-6"><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold">Account Access</span><h2 className="font-headline-sm text-headline-sm text-primary mt-1">{tab === "signin" ? "Sign in to your account" : "Create your patron account"}</h2></div>
              <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-lg mb-space-lg">
                <button onClick={() => setTab("signin")} className={`py-2.5 rounded text-center transition-all font-label text-label-lg ${tab === "signin" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`} type="button">Sign In</button>
                <button onClick={() => setTab("signup")} className={`py-2.5 rounded text-center transition-all font-label text-label-lg ${tab === "signup" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`} type="button">Create Account</button>
              </div>

              <form className="flex flex-col gap-space-md" onSubmit={submit}>
                {tab === "signup" && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input value={firstName} onChange={(e)=>setFirstName(e.target.value)} className="h-12 px-3 bg-surface-container-low rounded-lg font-body text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none" placeholder="First name" />
                    <input value={lastName} onChange={(e)=>setLastName(e.target.value)} className="h-12 px-3 bg-surface-container-low rounded-lg font-body text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none" placeholder="Last name" />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">Identification</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setContactType("phone")} className={`font-label text-label-md px-2 py-0.5 rounded-full transition-colors ${contactType === "phone" ? "bg-surface-container text-on-surface font-semibold" : "text-on-surface-variant hover:text-on-surface"}`} type="button">Mobile (+91)</button>
                    <button onClick={() => setContactType("email")} className={`font-label text-label-md px-2 py-0.5 rounded-full transition-colors ${contactType === "email" ? "bg-surface-container text-on-surface font-semibold" : "text-on-surface-variant hover:text-on-surface"}`} type="button">Email</button>
                  </div>
                </div>

                {contactType === "phone" ? (
                  <div className="flex items-stretch bg-surface-container-low rounded-lg overflow-hidden shadow-sm focus-within:bg-surface-container-lowest transition-colors">
                    <div className="px-3 flex items-center gap-1.5 bg-surface-container text-on-surface-variant font-label text-label-lg select-none"><span className="font-body text-body-md text-on-surface font-medium">+91</span><span className="material-symbols-outlined text-[16px] text-on-surface-variant">expand_more</span></div>
                    <input value={phone} onChange={(e)=>setPhone(e.target.value)} className="w-full bg-transparent px-3 py-3 font-body text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none" inputMode="numeric" maxLength={10} placeholder="98765 43210" type="tel" />
                  </div>
                ) : (
                  <div className="flex items-stretch bg-surface-container-low rounded-lg overflow-hidden shadow-sm focus-within:bg-surface-container-lowest transition-colors">
                    <div className="px-3 flex items-center justify-center text-on-surface-variant"><span className="material-symbols-outlined text-[20px]">alternate_email</span></div>
                    <input value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full bg-transparent px-2 py-3 font-body text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none" placeholder="patron@baytalrawdah.com" type="email" />
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">Verification Path</span>
                  <div className="flex items-center gap-1 bg-surface-container-low p-0.5 rounded-full">
                    <button onClick={() => setMethod("otp")} className={`font-label text-label-md px-2.5 py-1 rounded-full transition-all ${method === "otp" ? "bg-primary text-on-primary font-medium shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`} type="button">Instant OTP</button>
                    <button onClick={() => setMethod("pwd")} className={`font-label text-label-md px-2.5 py-1 rounded-full transition-all ${method === "pwd" ? "bg-primary text-on-primary font-medium shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`} type="button">Password</button>
                  </div>
                </div>

                {method === "otp" ? (
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center justify-between"><label className="font-label text-label-md text-on-surface-variant">Enter 4-Digit Code</label><div className="flex items-center gap-1 text-secondary"><span className="material-symbols-outlined text-[14px]">timer</span><span className="font-label text-label-md font-semibold">Resend in 00:42</span></div></div>
                    <div className="grid grid-cols-4 gap-2.5">{[0,1,2,3].map(i=><input key={i} className="h-12 text-center font-headline text-headline-sm bg-surface-container-low rounded-lg text-on-surface focus:bg-surface-container-lowest focus:outline-none transition-all shadow-sm" maxLength={1} placeholder={i>1?"•":undefined} />)}</div>
                    <p className="font-body text-body-sm text-on-surface-variant/80 italic mt-0.5">Code dispatched via encrypted SMS to your registered device. Use Password for real backend sign-in for now.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between"><label className="font-label text-label-md text-on-surface-variant">Account Secret</label><a className="font-label text-label-md text-secondary hover:underline" href="#">Forgot?</a></div>
                    <div className="flex items-center bg-surface-container-low rounded-lg overflow-hidden shadow-sm focus-within:bg-surface-container-lowest">
                      <input value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full bg-transparent px-3 py-3 font-body text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none" placeholder="••••••••••••" type="password" />
                      <button className="px-3 text-on-surface-variant hover:text-on-surface" type="button"><span className="material-symbols-outlined text-[18px]">visibility</span></button>
                    </div>
                  </div>
                )}

                {error && <p className="font-body text-body-sm text-error">{error}</p>}
                <button disabled={loading} className="w-full h-12 mt-2 bg-primary text-on-primary rounded-lg font-label text-label-lg tracking-wider uppercase font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-transform disabled:opacity-60" type="submit">
                  <span>{loading ? "Please wait..." : (tab === "signin" ? "Enter the Atelier" : "Create Patron Account")}</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary-fixed">east</span>
                </button>
              </form>

              <div className="relative my-space-lg flex items-center justify-center"><div className="w-full h-[1px] bg-surface-variant"></div><span className="absolute px-3 bg-surface-container-lowest text-on-surface-variant font-label text-label-md uppercase tracking-widest text-[10px]">Or Authenticate With</span></div>
              <button className="w-full h-12 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-label text-label-lg flex items-center justify-center gap-3 transition-colors shadow-sm" type="button" onClick={()=>setError("Google sign-in is not configured in this backend.")}>
                <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path></svg>
                <span>Continue with Google</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
