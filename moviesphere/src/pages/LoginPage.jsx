import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { login, clearAuthError, selectAuthStatus, selectAuthError, selectIsAuthenticated } from '../features/auth/authSlice';
import OAuthButtons from '../components/auth/OAuthButtons';

const POSTERS = [
  ['qNBAXBIQlnOThrVvA6mA2B5ggV6','1BIoFxDS89WK64mBe7TTyRaF55J','rktDFPbfHfUbArZ6OOOKsXcv0Bm'],
  ['t6HIqrRAclMCA60NsSmeqe9RmNV','gajva2L0rPYkEWjzgFlBXCAVBE5','hek3koDUyRQk7FIhPXsa6mT2Zc3'],
  ['qJ2tW6WMUDux911r6m7haRef0WH','1E5baAaEse26fej7uHcjOgEE2t2','6FfCtAuVAW8XJjZ7eWeLibRLWTw'],
];

const Field = ({ label, id, type = 'text', value, onChange, placeholder, error, icon, rightEl }) => (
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
  </div>
);

const LoginPage = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const status    = useSelector(selectAuthStatus);
  const authErr   = useSelector(selectAuthError);
  const isAuth    = useSelector(selectIsAuthenticated);
  const from      = location.state?.from?.pathname || '/';

  useEffect(() => { if (isAuth) navigate(from, { replace: true }); }, [isAuth]);
  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const [form,     setForm]     = useState({ email: '', password: '' });
  const [errors,   setErrors]   = useState({});
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.trim())          e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password)              e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    const r = await dispatch(login({ email: form.email.trim().toLowerCase(), password: form.password }));
    if (login.fulfilled.match(r)) navigate(from, { replace: true });
  };

  const loading = status === 'loading';

  return (
    <div className="min-h-screen bg-[#120808] flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden">
        <div className="absolute inset-0 grid grid-cols-3 gap-2 p-2 opacity-45 rotate-6 scale-125 pointer-events-none">
          {POSTERS.map((col, ci) => (
            <div key={ci} className={`space-y-2 ${ci===1?'-mt-10':''}`}>
              {col.map((id, i) => (
                <div key={i} className={`w-full rounded-xl bg-cover bg-center shadow-2xl ${i===1?'h-44':'h-60'}`}
                  style={{backgroundImage:`url(https://image.tmdb.org/t/p/w342/${id}.jpg)`}} />
              ))}
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#120808]/80 via-[#120808]/20 to-[#120808]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120808] via-transparent to-transparent" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
              <span className="material-symbols-outlined text-white fill-icon text-[22px] leading-none">movie</span>
            </div>
            <span className="text-xl font-extrabold">MovieSphere</span>
          </div>
          <div className="space-y-6 max-w-sm">
            <div className="w-10 h-1 bg-primary rounded-full" />
            <h2 className="text-4xl font-black text-white leading-tight">Unlimited Cinema.</h2>
            <p className="text-slate-400 leading-relaxed">Join the world's largest community of movie enthusiasts. Track, discover and enjoy.</p>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/8">
              {[['10K+','Movies'],['5K+','TV Shows'],['1M+','Users']].map(([n,l])=>(
                <div key={l}><p className="text-2xl font-black text-primary">{n}</p><p className="text-xs text-slate-500 mt-0.5">{l}</p></div>
              ))}
            </div>
          </div>
          <p className="text-slate-600 text-xs flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">lock</span>Data encrypted end-to-end
          </p>
        </div>
      </div>

      {/* Right: form */}
      <motion.div
        initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
        className="flex-1 flex items-center justify-center px-6 py-12 overflow-y-auto"
      >
        <div className="w-full max-w-sm space-y-7">
          <div className="lg:hidden flex items-center gap-2 mb-2">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-white fill-icon text-[16px] leading-none">movie</span>
            </div>
            <span className="text-lg font-extrabold">Movie<span className="text-primary">Sphere</span></span>
          </div>

          <div>
            <h1 className="text-3xl font-black text-white mb-1.5">Welcome back</h1>
            <p className="text-slate-500 text-sm">Enter your credentials to sign in.</p>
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
            <Field label="Email" id="email" type="email" value={form.email} placeholder="name@example.com"
              error={errors.email} icon="mail"
              onChange={e => { setForm(f=>({...f,email:e.target.value})); setErrors(v=>({...v,email:''})); }} />
            <Field label="Password" id="password" type={showPass?'text':'password'} value={form.password}
              placeholder="••••••••" error={errors.password} icon="lock"
              onChange={e => { setForm(f=>({...f,password:e.target.value})); setErrors(v=>({...v,password:''})); }}
              rightEl={<button type="button" tabIndex={-1} onClick={()=>setShowPass(p=>!p)} className="text-slate-500 hover:text-slate-300">
                <span className="material-symbols-outlined text-[18px] leading-none">{showPass?'visibility_off':'visibility'}</span>
              </button>}
            />
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-slate-500">
                <input type="checkbox" className="rounded border-white/20 text-primary bg-transparent" />
                Remember me
              </label>
              <span className="text-primary hover:underline cursor-pointer font-medium">Forgot password?</span>
            </div>
            <motion.button type="submit" disabled={loading} whileHover={{scale:1.01}} whileTap={{scale:0.99}}
              className="w-full h-12 bg-primary hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
            >
              {loading ? <><div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>Signing in…</> : 'Sign in'}
            </motion.button>
          </form>

          <OAuthButtons label="sign in" />

          <p className="text-center text-slate-500 text-sm">
            Don't have an account?{' '}
            <Link to="/signup" state={{from:location.state?.from}} className="text-primary font-bold hover:underline">Create one free</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
export default LoginPage;
