// import { useState } from 'react';
// import { Navigate, useLocation, useNavigate } from 'react-router-dom';
// import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
// import { BrandMark } from '../components/Icons';
// import Field from '../components/Field';
// import { useAuth } from '../context/AuthContext';

// export default function Login() {
//   const { login, isAuthenticated } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [show, setShow] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState('');

//   if (isAuthenticated) return <Navigate to="/" replace />;

//   async function submit(e) {
//     e.preventDefault();
//     setError('');
//     if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
//     setBusy(true);
//     try {
//       await login(email.trim(), password);
//       const from = location.state?.from?.pathname;
//       navigate(from && from !== '/login' ? from : '/', { replace: true });
//     } catch (err) {
//       setError(err.status === 401 ? 'Invalid email or password.' : err.message);
//       setBusy(false);
//     }
//   }

//   // A handful of small floating diamonds, positioned/sized/timed slightly differently for an organic feel.
//   const diamonds = [
//     { top: '18%', left: '62%', size: 10, dur: '7s', delay: '0s' },
//     { top: '32%', left: '82%', size: 14, dur: '9s', delay: '-2s' },
//     { top: '58%', left: '70%', size: 8, dur: '6.5s', delay: '-4s' },
//     { top: '72%', left: '88%', size: 12, dur: '8s', delay: '-1s' },
//     { top: '46%', left: '58%', size: 6, dur: '5.5s', delay: '-3s' },
//     { top: '14%', left: '90%', size: 9, dur: '7.5s', delay: '-5s' },
//   ];

//   return (
//     <div className="login-page">
//       <section className="login-art">
//         <div className="login-diamonds" aria-hidden="true">
//           {diamonds.map((d, i) => (
//             <i key={i} style={{ top: d.top, left: d.left, width: d.size, height: d.size, animationDuration: d.dur, animationDelay: d.delay }} />
//           ))}
//         </div>

//         <div className="brand-line anim-rise" style={{ animationDelay: '.05s' }}><BrandMark size={46} /><b>TILES CALCULATOR</b></div>

//         <div className="art-mid">
//           <div className="eyebrow anim-rise" style={{ animationDelay: '.15s' }}>Plan / Measure / Calculate</div>
//           <h2 className="anim-rise" style={{ marginTop: 14, animationDelay: '.22s' }}>Spaces that inspire.</h2>
//           <p className="anim-rise" style={{ animationDelay: '.3s' }}>Accurate tile requirements for every room, wall and staircase — planned smarter, built better.</p>
//         </div>

//         <div className="eyebrow anim-rise" style={{ animationDelay: '.38s' }}>Better spaces start with right measurements</div>
//       </section>

//       <section className="login-form-wrap">
//         <span className="login-blob b1" aria-hidden="true" />
//         <span className="login-blob b2" aria-hidden="true" />

//         <div className="card login-card anim-rise" style={{ animationDelay: '.15s' }}>
//           <div className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />Welcome back</div>
//           <h1>Sign in</h1>
//           <p className="sub">Use your account email and password.</p>
//           <form onSubmit={submit} noValidate>
//             {error && <div className="alert alert-error" role="alert">{error}</div>}
//             <Field label="Email" htmlFor="email">
//               <div className="adorn">
//                 <span className="adorn-icon"><Mail size={18} /></span>
//                 <input id="email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoFocus />
//               </div>
//             </Field>
//             <Field label="Password" htmlFor="password">
//               <div className="adorn">
//                 <span className="adorn-icon"><Lock size={18} /></span>
//                 <input id="password" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
//                 <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
//                   {show ? <EyeOff size={18} /> : <Eye size={18} />}
//                 </button>
//               </div>
//             </Field>
//             <button type="submit" className="btn btn-primary btn-lg btn-shine" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
//           </form>
//         </div>
//       </section>
//     </div>
//   );
// }


import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, LayoutGrid, Layers, ChartNoAxesColumn } from 'lucide-react';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';
import '../styles/login.css';

const REMEMBER_KEY = 'tc.remember.email';
const readRemembered = () => { try { return localStorage.getItem(REMEMBER_KEY) || ''; } catch { return ''; } };

/** Four-diamond logo. `dark` = logo on the light card (dark bottom diamond). */
function LoginMark({ size = 56, dark = false }) {
  const id = dark ? 'lmd' : 'lml';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e2bf9a" /><stop offset="1" stopColor="#b98c63" /></linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9a27c" /><stop offset="1" stopColor="#9a7451" /></linearGradient>
      </defs>
      <g transform="rotate(45 32 32)">
        <rect x="15" y="15" width="16" height="16" fill={`url(#${id}-a)`} />
        <rect x="33" y="15" width="16" height="16" fill={`url(#${id}-b)`} />
        <rect x="15" y="33" width="16" height="16" fill={`url(#${id}-b)`} />
        <rect x="33" y="33" width="16" height="16" fill={dark ? '#1f1f1f' : '#f4efe8'} />
      </g>
    </svg>
  );
}

/** Diagonal tile-sample decoration for the top-right corner of the sign-in card. */
function CardDeco() {
  return (
    <svg className="lp-deco" viewBox="0 0 340 340" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id="dw1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b88a5e" /><stop offset="1" stopColor="#8c6340" /></linearGradient>
        <linearGradient id="dw2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c59b70" /><stop offset="1" stopColor="#a47a52" /></linearGradient>
        <linearGradient id="dm1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1eee9" /><stop offset="1" stopColor="#dcd6cc" /></linearGradient>
        <linearGradient id="dm2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e4ded4" /><stop offset="1" stopColor="#cfc7ba" /></linearGradient>
        <linearGradient id="dc1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0e4d3" /><stop offset="1" stopColor="#e1cfb6" /></linearGradient>
      </defs>
      <polygon points="30,0 90,0 340,250 340,310" fill="url(#dc1)" />
      <polygon points="90,0 170,0 340,170 340,250" fill="url(#dm1)" />
      <polygon points="170,0 225,0 340,115 340,170" fill="url(#dm2)" />
      <polygon points="225,0 340,0 340,115" fill="url(#dw1)" />
      <polygon points="300,0 340,0 340,40" fill="url(#dw2)" />
      <g stroke="rgba(255,255,255,.7)" strokeWidth="1.5" fill="none">
        <line x1="90" y1="0" x2="340" y2="250" /><line x1="170" y1="0" x2="340" y2="170" /><line x1="225" y1="0" x2="340" y2="115" />
      </g>
    </svg>
  );
}

const FEATURES = [
  { icon: LayoutGrid, label: 'Accurate\nCalculation' },
  { icon: Layers, label: 'Plan\nBetter' },
  { icon: ChartNoAxesColumn, label: 'Beautiful\nSpaces' },
];

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(readRemembered);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(() => !!readRemembered());
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setError(''); setInfo('');
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    setBusy(true);
    try {
      await login(email.trim(), password);
      // "Remember me" only remembers the email address on this device, never the password.
      try { remember ? localStorage.setItem(REMEMBER_KEY, email.trim()) : localStorage.removeItem(REMEMBER_KEY); } catch { /* storage unavailable */ }
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/login' ? from : '/', { replace: true });
    } catch (err) {
      setError(err.status === 401 ? 'Invalid email or password.' : err.message);
      setBusy(false);
    }
  }

  return (
    <div className="lp">
      <div className="lp-bg" aria-hidden="true"><span className="lp-photo" /></div>

      {/* ------------------------------ left: brand panel ------------------------------ */}
      <section className="lp-art">
        <div className="lp-art-inner">
          <div className="lp-brand">
            <LoginMark size={60} />
            <div className="lp-brand-name"><b>TILES</b><span>CALCULATOR</span></div>
          </div>

          <div className="lp-mid">
            <div className="lp-eyebrow">Plan / Measure / Calculate</div>
            <h2>Spaces<br />that <em>inspire.</em></h2>
            <p>Get accurate tile requirements for every room, wall and staircase — planned smarter, built better.</p>
          </div>

          <div className="lp-rule" aria-hidden="true" />
          <ul className="lp-features">
            {FEATURES.map(({ icon: Icon, label }) => (
              <li key={label}>
                <span className="lp-feature-ico"><Icon size={26} strokeWidth={1.3} /></span>
                <span className="lp-feature-label">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------ right: sign-in card ---------------------------- */}
      <section className="lp-form-wrap">
        <div className="lp-card">
          <CardDeco />
          <div className="lp-card-brand">
            <LoginMark size={52} dark />
            <div className="lp-card-brand-name"><b>TILES</b><span>CALCULATOR</span></div>
          </div>

          <div className="lp-welcome"><i aria-hidden="true" />Welcome back</div>
          <h1>Sign in</h1>
          <p className="lp-sub">Use your account email and password to continue to Tiles Calculator.</p>

          <form onSubmit={submit} noValidate>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {info && <div className="alert alert-info" role="status">{info}</div>}

            <Field label="Email" htmlFor="email">
              <div className="adorn">
                <span className="adorn-icon"><Mail size={20} strokeWidth={1.6} /></span>
                <input id="email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoFocus />
              </div>
            </Field>

            <Field label="Password" htmlFor="password">
              <div className="adorn">
                <span className="adorn-icon"><Lock size={20} strokeWidth={1.6} /></span>
                <input id="password" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
                <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <Eye size={20} strokeWidth={1.6} /> : <EyeOff size={20} strokeWidth={1.6} />}
                </button>
              </div>
            </Field>

            <div className="lp-row">
              <label className="lp-check">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span>Remember me</span>
              </label>
              <button type="button" className="lp-link" onClick={() => { setError(''); setInfo('Please contact your administrator to reset your password.'); }}>
                Forgot password?
              </button>
            </div>

            <button type="submit" className="lp-submit" disabled={busy}>
              <span>{busy ? 'Signing in…' : 'Sign in'}</span>
              <ArrowRight size={20} strokeWidth={1.6} />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
