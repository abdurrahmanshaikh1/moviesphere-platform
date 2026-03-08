import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { register, clearAuthError, selectAuthStatus, selectAuthError, selectIsAuthenticated } from '../features/auth/authSlice';
import OAuthButtons from '../components/auth/OAuthButtons';

const Field = ({ label, id, type='text', value, onChange, placeholder, error, icon, rightEl, hint }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-sm font-semibold text-slate-300">{label}</label>
    <div className={`flex items-center gap-3 px-4 h-12 rounded-xl border bg-white/5 transition-colors ${error ? 'border-red-500/50' : 'border-white/10 focus-within:border-primary/60'}`}>
      {icon && <span className="material-symbols-outlined text-slate-500 text-[18px] shrink-0">{icon}</span>}
      <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} autoComplete={id}
        className="flex-1 bg-transparent text-slate-100 placeholder-slate-600 text-sm outline-none font-medium" />
      {rightEl}
    </div>
    <AnimatePresence>
      {error && <motion.p initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="text-xs text-red-400 flex items-center gap-1"><span className="material-symbols-outlined text-xs leading-none">error</span>{error}</motion.p>}
    </AnimatePresence>
    {hint && !error && <p className="text-xs text-slate-600">{hint}</p>}
  </div>
);

const StrengthBar = ({ pw }) => {
  if (!pw) return null;
  const s = [pw.length>=8, /[A-Z]/.test(pw), /[0-9]/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length;
  const cfg = [null,{label:'Weak',color:'bg-red-500',text:'text-red-400'},{label:'Fair',color:'bg-yellow-500',text:'text-yellow-400'},{label:'Good',color:'bg-blue-400',text:'text-blue-400'},{label:'Strong',color:'bg-green-400',text:'text-green-400'}];
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">{[1,2,3,4].map(i=><div key={i} className={`flex-1 h-1 rounded-full transition-all duration-300 ${i<=s?cfg[s].color:'bg-white/8'}`}/>)}</div>
      <p className={`text-xs font-semibold ${cfg[s].text}`}>{cfg[s].label}</p>
    </div>
  );
};

const SignupPage = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const status    = useSelector(selectAuthStatus);
  const authErr   = useSelector(selectAuthError);
  const isAuth    = useSelector(selectIsAuthenticated);
  const from      = location.state?.from?.pathname || '/';

  useEffect(() => { if (isAuth) navigate(from, { replace: true }); }, [isAuth]);
  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const [form,     setForm]     = useState({ name:'', email:'', password:'', confirm:'' });
  const [errors,   setErrors]   = useState({});
  const [showPass, setShowPass] = useState(false);
  const [agreed,   setAgreed]   = useState(false);

  const set = (k) => (e) => { setForm(p=>({...p,[k]:e.target.value})); setErrors(v=>({...v,[k]:''})); };

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.trim())               e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 8)         e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm)   e.confirm  = 'Passwords do not match';
    if (!agreed)                          e.terms    = 'You must accept the terms';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    const r = await dispatch(register({ name:form.name.trim(), email:form.email.trim().toLowerCase(), password:form.password }));
    if (register.fulfilled.match(r)) navigate(from, { replace: true });
  };

  const loading = status === 'loading';

  return (
    <div className="min-h-screen bg-[#120808] flex flex-col lg:flex-row">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 relative flex-col bg-[#1a0a0a] border-r border-[#3d1f1f]">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary/6 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative z-10 flex flex-col justify-between p-10 h-full">
          <div className="flex items-center gap-2">
            <div className="size-9 bg-primary rounded-xl flex items-center justify-center shadow-primary/30 shadow-lg">
              <span className="material-symbols-outlined text-white fill-icon text-[20px] leading-none">movie</span>
            </div>
            <span className="font-extrabold text-base">Movie<span className="text-primary">Sphere</span></span>
          </div>
          <div className="space-y-7">
            <div>
              <div className="w-10 h-1 bg-primary rounded-full mb-5" />
              <h2 className="text-3xl font-black text-white leading-tight">Your personal<br/><span className="text-primary">film universe</span><br/>awaits.</h2>
              <p className="text-slate-500 text-sm leading-relaxed mt-3 max-w-xs">Track what you've watched, build your watchlist, and discover your next obsession.</p>
            </div>
            <ul className="space-y-3">
              {[
                ['bookmark', 'Build your watchlist'],
                ['favorite', 'Save favorites'],
                ['search',   'Discover movies & shows'],
                ['play_circle', 'Watch trailers'],
              ].map(([icon,text]) => (
                <li key={text} className="flex items-center gap-3 text-sm text-slate-400">
                  <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-[16px] leading-none">{icon}</span>
                  </div>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-slate-700 text-xs flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm">shield</span>Free forever · No credit card
          </p>
        </div>
      </div>

      {/* Right: form */}
      <motion.div
        initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
        className="flex-1 flex justify-center items-start lg:items-center px-6 py-10 overflow-y-auto"
      >
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-white fill-icon text-[16px] leading-none">movie</span>
            </div>
            <span className="font-extrabold text-lg">Movie<span className="text-primary">Sphere</span></span>
          </div>

          <div>
            <h1 className="text-3xl font-black text-white mb-1">Create Account</h1>
            <p className="text-slate-500 text-sm">Join free. No credit card needed.</p>
          </div>

          <AnimatePresence>
            {authErr && (
              <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                <span className="material-symbols-outlined text-red-400 text-[18px] shrink-0">error</span>{authErr}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Field label="Full Name" id="name" value={form.name} onChange={set('name')} placeholder="John Doe" error={errors.name} icon="person" />
            <Field label="Email" id="email" type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" error={errors.email} icon="mail" />
            <div>
              <Field label="Password" id="new-password" type={showPass?'text':'password'} value={form.password} onChange={set('password')}
                placeholder="Min. 8 characters" error={errors.password} icon="lock"
                hint="Use uppercase, numbers & symbols for a stronger password"
                rightEl={<button type="button" tabIndex={-1} onClick={()=>setShowPass(p=>!p)} className="text-slate-500 hover:text-slate-300">
                  <span className="material-symbols-outlined text-[18px] leading-none">{showPass?'visibility_off':'visibility'}</span>
                </button>}
              />
              <StrengthBar pw={form.password} />
            </div>
            <Field label="Confirm Password" id="confirm-password" type={showPass?'text':'password'} value={form.confirm} onChange={set('confirm')} placeholder="••••••••" error={errors.confirm} icon="lock_reset" />

            {/* Terms */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer select-none group">
                <div onClick={() => { setAgreed(a=>!a); setErrors(v=>({...v,terms:''})); }}
                  className={`shrink-0 size-5 mt-0.5 rounded-md border-2 flex items-center justify-center transition-colors ${agreed ? 'bg-primary border-primary' : 'border-white/20 group-hover:border-primary/40'}`}>
                  {agreed && <span className="material-symbols-outlined text-white text-xs leading-none">check</span>}
                </div>
                <span className="text-sm text-slate-500 leading-snug">
                  I agree to the <span className="text-primary cursor-pointer hover:underline">Terms</span> and <span className="text-primary cursor-pointer hover:underline">Privacy Policy</span>
                </span>
              </label>
              <AnimatePresence>
                {errors.terms && <motion.p initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="text-xs text-red-400 flex items-center gap-1 mt-1 pl-8"><span className="material-symbols-outlined text-xs leading-none">error</span>{errors.terms}</motion.p>}
              </AnimatePresence>
            </div>

            <motion.button type="submit" disabled={loading} whileHover={{scale:1.01}} whileTap={{scale:0.99}}
              className="w-full h-12 bg-primary hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
            >
              {loading ? <><div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>Creating account…</> : 'Create My Account'}
            </motion.button>
          </form>

          <OAuthButtons label="register" />

          <p className="text-center text-slate-500 text-sm">
            Already have an account?{' '}
            <Link to="/login" state={{from:location.state?.from}} className="text-primary font-bold hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
export default SignupPage;
