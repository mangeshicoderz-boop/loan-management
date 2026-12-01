import React, { useEffect, useMemo, useRef, useState } from 'react';

/* ------------------------------------------------------------------ */
/*  BL_Policy_Analyzer – Loan Management System (clickable prototype)  */
/*  One React app: sign-in, role-based sidebar and seven screens.      */
/*  All data is sample data held in memory; a refresh resets it.       */
/* ------------------------------------------------------------------ */

const CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:Inter,system-ui,sans-serif;color:#101828;background:#F5F6F8}
button,input,select{font:inherit}
a{color:#2F5BEA}
:focus-visible{outline:2px solid #2F5BEA;outline-offset:2px}
.app{display:flex;flex-wrap:wrap;min-height:100vh}
.side{flex:1 1 220px;max-width:100%;background:#101828;padding:24px 16px;display:flex;flex-direction:column;gap:4px}
.brand{padding:0 12px 20px;display:flex;flex-direction:column;gap:2px}
.brand b{font-family:'Space Grotesk',Inter,sans-serif;font-size:17px;font-weight:600;color:#fff;overflow-wrap:anywhere}
.brand span{font-size:12px;color:#98A2B3}
.nav{display:block;width:100%;text-align:left;padding:11px 12px;border-radius:8px;border:0;background:transparent;color:#D0D5DD;font-size:14px;font-weight:500;cursor:pointer}
.nav:hover{background:#1D2939}
.nav.on{background:#1D2939;color:#fff;font-weight:600}
.side-foot{margin-top:auto;padding:16px 12px 0;border-top:1px solid #344054;font-size:13px;color:#D0D5DD}
.link-btn{border:0;background:none;padding:0;margin-top:6px;color:#8FA8FF;font-weight:600;cursor:pointer;font-size:13px}
.main{flex:999 1 560px;min-width:0;padding:32px 40px 48px;display:flex;flex-direction:column;gap:20px}
@media (max-width:640px){.main{padding:24px 16px 40px}}
.h1{margin:4px 0 0;font-family:'Space Grotesk',Inter,sans-serif;font-size:28px;font-weight:600}
.h2{margin:0;font-size:16px;font-weight:600}
.sub{margin:0;font-size:13px;color:#475467}
.head{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between}
.card{background:#fff;border:1px solid #EAECF0;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:12px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.kpi{background:#fff;border:1px solid #EAECF0;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:6px}
.kpi .v{font-family:'Space Grotesk',Inter,sans-serif;font-size:28px;font-weight:600}
.kpi .l,.kpi .n{font-size:13px;color:#475467}
.row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
.btn{min-height:44px;padding:0 18px;border:0;border-radius:8px;background:#2F5BEA;color:#fff;font-weight:600;font-size:14px;cursor:pointer}
.btn:hover{background:#2449C9}
.btn:disabled{background:#EAECF0;color:#475467;cursor:not-allowed}
.btn.dark{background:#101828}
.btn.green{background:#067647}
.btn2{min-height:44px;padding:0 16px;border:1px solid #D0D5DD;border-radius:8px;background:#fff;color:#344054;font-weight:500;font-size:14px;cursor:pointer}
.btn2.red{border-color:#B42318;color:#B42318;font-weight:600}
.sm{min-height:40px;font-size:13px;padding:0 14px}
.tabs{display:flex;flex-wrap:wrap;gap:4px;padding:4px;background:#EAECF0;border-radius:10px;align-self:flex-start}
.tab{min-height:40px;padding:0 14px;border:0;border-radius:8px;background:transparent;color:#344054;font-size:14px;font-weight:500;cursor:pointer}
.tab.on{background:#fff;color:#101828;font-weight:600}
.chip{min-height:40px;padding:0 14px;border:1px solid #D0D5DD;border-radius:999px;background:#fff;color:#344054;font-size:13px;font-weight:500;cursor:pointer}
.chip.on{background:#101828;border-color:#101828;color:#fff;font-weight:600}
.pill{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}
.scroll{overflow-x:auto}
.tbl{width:100%;border-collapse:collapse;font-size:14px}
.tbl th{text-align:left;color:#475467;font-size:12px;font-weight:500;padding:10px 8px}
.tbl td{padding:12px 8px;border-top:1px solid #EAECF0;vertical-align:middle}
.tbl .r{text-align:right;font-variant-numeric:tabular-nums}
.field{display:flex;flex-direction:column;gap:6px}
.field label,.lbl{font-size:13px;color:#344054}
.input{min-height:44px;padding:0 12px;border:1px solid #D0D5DD;border-radius:8px;font-size:14px;color:#101828;background:#fff;width:100%}
.grid-fields{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
.banner{padding:14px 16px;border-radius:10px;font-size:14px;border:1px solid}
.err{margin:0;font-size:13px;color:#B42318}
.kv{display:flex;justify-content:space-between;gap:12px;font-size:14px}
.kv span:first-child{color:#475467}
.bar-bg{height:8px;background:#F2F4F7;border-radius:4px}
.bar{height:8px;border-radius:4px;background:#2F5BEA}
.sr{position:absolute;left:-9999px}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;

/* ---------------- shared helpers and sample data ---------------- */

const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const emiOf = (P, ratePct, n) => {
  const r = ratePct / 1200;
  const g = Math.pow(1 + r, n);
  return (P * r * g) / (g - 1);
};

const STAGE_COLORS = {
  New: ['#F2F4F7', '#344054'],
  'Docs pending': ['#FFFAEB', '#B54708'],
  Verified: ['#EEF4FF', '#3538CD'],
  'With bank': ['#F4F3FF', '#5925DC'],
  Sanctioned: ['#ECFDF3', '#067647'],
  Disbursed: ['#ECFDF3', '#067647'],
  Rejected: ['#FEF3F2', '#B42318'],
};
const Pill = ({ text, colors }) => {
  const [bg, fg] = colors || STAGE_COLORS[text] || ['#F2F4F7', '#344054'];
  return <span className="pill" style={{ background: bg, color: fg }}>{text}</span>;
};

const ROLES = {
  exec: { label: 'Ops executive', desc: 'Add and work cases', home: 'applications', nav: ['dashboard', 'newCustomer', 'applications'] },
  manager: { label: 'Ops manager', desc: 'Approve and monitor', home: 'dashboard', nav: ['dashboard', 'applications', 'partners', 'commissions'] },
  admin: { label: 'Admin', desc: 'Lenders, rules, users', home: 'partners', nav: ['dashboard', 'newCustomer', 'applications', 'partners', 'policy', 'commissions'] },
  rm: { label: 'Bank partner RM', desc: 'Files sent to my bank', home: 'applications', nav: ['applications'] },
};
const NAV_LABELS = {
  dashboard: 'Dashboard',
  newCustomer: 'Add customer',
  applications: 'Applications',
  partners: 'Bank partners',
  policy: 'Policy rules',
  commissions: 'Commissions',
};

const BANKS = [
  { id: 'A', name: 'Partner Bank A', score: 700, income: 25000, foir: 50, minAge: 21, maxAge: 58, cities: null, emp: ['Salaried', 'Self-employed'], rate: 10.75, fee: '1.0%', commission: 1.2 },
  { id: 'B', name: 'Partner Bank B', score: 720, income: 30000, foir: 55, minAge: 21, maxAge: 60, cities: null, emp: ['Salaried'], rate: 11.25, fee: '1.5%', commission: 1.0 },
  { id: 'C', name: 'Partner NBFC C', score: 680, income: 20000, foir: 60, minAge: 21, maxAge: 60, cities: null, emp: ['Salaried', 'Self-employed'], rate: 12.5, fee: '2.0%', commission: 1.5 },
  { id: 'D', name: 'Partner Bank D', score: 750, income: 40000, foir: 45, minAge: 23, maxAge: 58, cities: ['Mumbai', 'Pune', 'Ahmedabad'], emp: ['Salaried'], rate: 10.25, fee: '0.5%', commission: 0.5 },
];

const INITIAL_APPS = [
  ['LN-24081', 'Rahul Mehta', 'Ahmedabad', 'Personal loan', 500000, 'With bank', 'Neha P.', '2h ago'],
  ['LN-24077', 'Priya Shah', 'Vadodara', 'Home loan', 3800000, 'Docs pending', 'Arjun K.', '4h ago'],
  ['LN-24069', 'Imran Qureshi', 'Surat', 'Business loan', 1500000, 'Rejected', 'Neha P.', 'Yesterday'],
  ['LN-24088', 'Kavya Iyer', 'Pune', 'Personal loan', 250000, 'New', 'Unassigned', '12m ago'],
  ['LN-24085', 'Sanjay Patel', 'Ahmedabad', 'Loan against property', 2500000, 'Verified', 'Arjun K.', '1h ago'],
  ['LN-24062', 'Meera Joshi', 'Rajkot', 'Vehicle loan', 720000, 'Sanctioned', 'Neha P.', 'Yesterday'],
  ['LN-24051', 'Aditya Rao', 'Mumbai', 'Home loan', 6200000, 'Disbursed', 'Arjun K.', '2 days ago'],
  ['LN-24087', 'Fatima Sheikh', 'Ahmedabad', 'Business loan', 900000, 'New', 'Unassigned', '30m ago'],
].map(([id, name, city, product, amount, stage, owner, updated]) => ({ id, name, city, product, amount, stage, owner, updated }));

const INITIAL_COMMISSIONS = [
  { id: 'LN-24044', name: 'Neel Desai', bank: 'Partner Bank B', amount: 1200000, rate: 1.0, status: 'Pending invoice' },
  { id: 'LN-24062', name: 'Meera Joshi', bank: 'Partner NBFC C', amount: 720000, rate: 1.5, status: 'Invoiced' },
  { id: 'LN-24051', name: 'Aditya Rao', bank: 'Partner Bank A', amount: 6200000, rate: 0.8, status: 'Received' },
  { id: 'LN-24039', name: 'Sara Khan', bank: 'Partner NBFC C', amount: 400000, rate: 1.5, status: 'Received' },
];

const nowTime = () => {
  const t = new Date();
  return 'Today, ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
};

/* ============================== APP ============================== */

export default function App() {
  const [role, setRole] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [apps, setApps] = useState(INITIAL_APPS);
  const [commissions, setCommissions] = useState(INITIAL_COMMISSIONS);
  const [openId, setOpenId] = useState(null);

  const signIn = (r) => {
    setRole(r);
    setPage(ROLES[r].home);
    setOpenId(null);
  };
  const go = (p) => {
    setPage(p);
    setOpenId(null);
    window.scrollTo(0, 0);
  };
  const openApp = (id) => {
    setPage('applications');
    setOpenId(id);
    window.scrollTo(0, 0);
  };
  const updateStage = (id, stage) =>
    setApps((list) => list.map((a) => (a.id === id ? { ...a, stage, updated: 'Just now' } : a)));
  const addDisbursal = (entry) =>
    setCommissions((list) => (list.some((c) => c.id === entry.id) ? list : [{ ...entry, status: 'Pending invoice' }, ...list]));
  const createApp = (data) => {
    const next = 'LN-' + (24089 + apps.filter((a) => a.owner === 'You').length);
    setApps((list) => [{ id: next, owner: 'You', updated: 'Just now', stage: 'Verified', ...data }, ...list]);
    openApp(next);
  };

  if (!role) return (<><style>{CSS}</style><Auth onSignIn={signIn} /></>);

  const R = ROLES[role];
  const openApp_ = apps.find((a) => a.id === openId);
  let screen;
  if (page === 'applications' && openApp_) {
    screen = <ApplicationDetail key={openApp_.id} app={openApp_} back={() => setOpenId(null)} onStage={updateStage} onDisbursed={addDisbursal} goCommissions={() => go('commissions')} canSeeCommissions={R.nav.includes('commissions')} />;
  } else if (page === 'dashboard') screen = <Dashboard apps={apps} go={go} openApp={openApp} canAdd={R.nav.includes('newCustomer')} />;
  else if (page === 'newCustomer') screen = <NewCustomer onCreate={createApp} />;
  else if (page === 'applications') screen = <Applications apps={role === 'rm' ? apps.filter((a) => a.stage === 'With bank' || a.stage === 'Sanctioned') : apps} openApp={openApp} rmView={role === 'rm'} />;
  else if (page === 'partners') screen = <BankPartners go={go} canEditRules={R.nav.includes('policy')} />;
  else if (page === 'policy') screen = <BankPolicy go={go} />;
  else if (page === 'commissions') screen = <Commissions rows={commissions} setRows={setCommissions} />;

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <nav className="side" aria-label="Main navigation">
          <div className="brand"><b>BL_Policy_Analyzer</b><span>Loan operations console</span></div>
          {R.nav.map((k) => (
            <button key={k} type="button" className={'nav' + (page === k ? ' on' : '')} aria-current={page === k ? 'page' : undefined} onClick={() => go(k)}>
              {NAV_LABELS[k]}
            </button>
          ))}
          <div className="side-foot">
            Signed in as {R.label}
            <br />
            <button type="button" className="link-btn" onClick={() => setRole(null)}>Sign out</button>
          </div>
        </nav>
        <main className="main">{screen}</main>
      </div>
    </>
  );
}

/* ============================== AUTH ============================== */

function Auth({ onSignIn }) {
  const [view, setView] = useState('login');
  const [role, setRole] = useState('exec');
  const [loginId, setLoginId] = useState('');
  const [pw, setPw] = useState('');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState('');
  const [agree, setAgree] = useState(false);
  const [reg, setReg] = useState({ name: '', email: '', mobile: '', org: '', pw: '', pw2: '' });
  const R = ROLES[role];
  const isReg = view === 'register';

  const signIn = () => {
    if (!loginId.trim() || !pw) return setErr('Enter your email or mobile and password.');
    setErr('');
    setOtp('');
    setView('otp');
  };
  const verify = () => {
    if (otp.length !== 6) return setErr('Enter all 6 digits of the code.');
    onSignIn(role);
  };
  const register = () => {
    if (role === 'admin') return setErr('Choose another role; Admin accounts are created by the platform owner.');
    if (['name', 'email', 'mobile', 'org', 'pw'].some((k) => !String(reg[k]).trim())) return setErr('Fill in every field to continue.');
    if (reg.pw.length < 8) return setErr('Password needs at least 8 characters.');
    if (reg.pw !== reg.pw2) return setErr('The two passwords do not match.');
    if (!agree) return setErr('Please accept the data-use terms.');
    setErr('');
    setView('done');
  };
  const regFields = [
    ['name', 'Full name', 'text', 'As on PAN'],
    ['email', 'Work email', 'email', 'name@agency.in'],
    ['mobile', 'Mobile number', 'tel', '10-digit mobile'],
    ['org', role === 'rm' ? 'Bank or NBFC name' : 'Branch / office', 'text', role === 'rm' ? 'e.g. Partner Bank A' : 'e.g. Ahmedabad head office'],
    ['pw', 'Create password', 'password', 'At least 8 characters'],
    ['pw2', 'Confirm password', 'password', ''],
  ];

  return (
    <div className="app">
      <aside style={{ flex: '1 1 420px', background: '#101828', color: '#F5F6F8', padding: '56px 56px 40px', display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 10, background: '#2F5BEA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Space Grotesk',Inter,sans-serif", fontWeight: 600, fontSize: 18 }}>BL</span>
          <span style={{ fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 22, fontWeight: 600, overflowWrap: 'anywhere' }}>BL_Policy_Analyzer</span>
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 460 }}>
          <h1 style={{ margin: 0, fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 36, lineHeight: 1.15, fontWeight: 600 }}>Business-loan cases, from documents to disbursal</h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: '#C9D1DE' }}>Each role sees only its own work: Ops staff handle cases, managers approve, admins maintain lender policies, and bank RMs see the files sent to them.</p>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: '#AEB8C8' }}>Data hosted in India · Two-step sign-in · Sample prototype</p>
      </aside>
      <main style={{ flex: '1 1 520px', padding: '48px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card" style={{ width: '100%', maxWidth: 500, padding: 32, gap: 20 }}>
          {(view === 'login' || isReg) && (
            <>
              <div className="tabs" role="tablist" style={{ alignSelf: 'stretch' }}>
                {[['login', 'Sign in'], ['register', 'Register']].map(([id, label]) => (
                  <button key={id} type="button" role="tab" aria-selected={view === id} className={'tab' + (view === id ? ' on' : '')} style={{ flex: 1 }} onClick={() => { setView(id); setErr(''); }}>{label}</button>
                ))}
              </div>
              <div className="field">
                <span className="lbl">{isReg ? 'I am registering as' : 'I am signing in as'}</span>
                <div role="radiogroup" aria-label="User role" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
                  {Object.entries(ROLES).map(([id, r]) => {
                    const on = id === role;
                    return (
                      <button key={id} type="button" role="radio" aria-checked={on} onClick={() => { setRole(id); setErr(''); }}
                        style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 10, border: on ? '2px solid #2F5BEA' : '1px solid #D0D5DD', background: on ? '#EEF4FF' : '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#101828' }}>{r.label}</span>
                        <span style={{ fontSize: 12, color: '#475467' }}>{r.desc}</span>
                      </button>
                    );
                  })}
                </div>
                {isReg && role === 'admin' && <p style={{ margin: 0, fontSize: 13, color: '#8A4500' }}>Admin accounts are created by the platform owner, not by self-registration.</p>}
              </div>
            </>
          )}

          {view === 'login' && (
            <>
              <div className="field"><label htmlFor="l-id">Work email or mobile</label><input id="l-id" className="input" autoComplete="username" placeholder="name@agency.in" value={loginId} onChange={(e) => { setLoginId(e.target.value); setErr(''); }} /></div>
              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><label htmlFor="l-pw">Password</label><a href="#forgot" onClick={(e) => e.preventDefault()} style={{ fontSize: 13, textDecoration: 'none' }}>Forgot password?</a></div>
                <input id="l-pw" type="password" className="input" autoComplete="current-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} />
              </div>
              {err && <p role="alert" className="err">{err}</p>}
              <button type="button" className="btn" onClick={signIn}>Sign in as {R.label}</button>
              <p className="sub" style={{ fontSize: 12 }}>Demo: any email and password work; any 6-digit code works.</p>
            </>
          )}

          {isReg && (
            <>
              {regFields.map(([k, label, type, ph]) => (
                <div className="field" key={k}><label htmlFor={'r-' + k}>{label}</label><input id={'r-' + k} type={type} className="input" placeholder={ph} value={reg[k]} onChange={(e) => { setReg({ ...reg, [k]: e.target.value }); setErr(''); }} /></div>
              ))}
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, color: '#344054', cursor: 'pointer' }}>
                <input type="checkbox" checked={agree} onChange={() => { setAgree(!agree); setErr(''); }} style={{ width: 18, height: 18, margin: 0 }} />
                <span>I agree to the data-use and confidentiality terms for customer information.</span>
              </label>
              {err && <p role="alert" className="err">{err}</p>}
              <button type="button" className="btn" onClick={register}>Request {R.label} access</button>
            </>
          )}

          {view === 'otp' && (
            <>
              <h2 style={{ margin: 0, fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 24, fontWeight: 600 }}>Enter the 6-digit code</h2>
              <p className="sub" style={{ fontSize: 14 }}>Sent to the mobile registered for {loginId}. Signing in as {R.label}.</p>
              <div className="field"><label htmlFor="otp">One-time code</label>
                <input id="otp" className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={otp}
                  onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setErr(''); }}
                  style={{ minHeight: 52, fontSize: 22, fontWeight: 600, letterSpacing: '0.4em' }} />
              </div>
              {err && <p role="alert" className="err">{err}</p>}
              <button type="button" className="btn" onClick={verify}>Verify and open {NAV_LABELS[R.home]}</button>
              <button type="button" className="btn2" onClick={() => { setView('login'); setErr(''); }}>Back to sign in</button>
            </>
          )}

          {view === 'done' && (
            <>
              <h2 style={{ margin: 0, fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 24, fontWeight: 600 }}>Access request sent</h2>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#344054' }}>
                We have your request for {R.label} access as {reg.name || 'a new user'}.{' '}
                {role === 'rm' ? 'Our admin team confirms your bank with the agency before activating the account.' : 'An Admin approves your account and assigns your branch.'}{' '}
                You will get an email and SMS when you can sign in.
              </p>
              <button type="button" className="btn" onClick={() => setView('login')}>Back to sign in</button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

/* ============================ DASHBOARD ============================ */

function Dashboard({ apps, go, openApp, canAdd }) {
  const [range, setRange] = useState('Today');
  const DATA = {
    Today: [['New applications', '18', 'Awaiting first review'], ['Docs pending', '7', 'Waiting on customer re-upload'], ['With banks', '23', 'Awaiting bank decision'], ['Disbursed', '₹42.5 L', 'Across 6 loans']],
    'This week': [['New applications', '96', '12% up on last week'], ['Docs pending', '21', 'Oldest is 3 days'], ['With banks', '64', 'Avg 4.2 days with bank'], ['Disbursed', '₹2.1 Cr', 'Across 27 loans']],
    'This month': [['New applications', '388', 'Personal loans lead'], ['Docs pending', '34', 'PAN mismatch most common'], ['With banks', '119', 'Across 6 partners'], ['Disbursed', '₹8.7 Cr', 'Across 104 loans']],
  };
  const STAGES = ['New', 'Docs pending', 'Verified', 'With bank', 'Sanctioned', 'Disbursed', 'Rejected'];
  const counts = STAGES.map((s) => [s, apps.filter((a) => a.stage === s).length]);
  const max = Math.max(1, ...counts.map((c) => c[1]));
  const attention = apps.filter((a) => ['Docs pending', 'Rejected', 'With bank'].includes(a.stage)).slice(0, 4);
  const issue = { 'Docs pending': 'Document mismatch or missing upload', Rejected: 'Rejected by lender, reroute to next bank', 'With bank': 'Bank query or decision pending' };

  return (
    <>
      <header className="head">
        <div><p className="sub">Operations overview · Sample data</p><h1 className="h1">Dashboard</h1></div>
        <div className="row" style={{ alignItems: 'center', gap: 12 }}>
          <div className="tabs" role="group" aria-label="Time range">
            {Object.keys(DATA).map((r) => (<button key={r} type="button" aria-pressed={range === r} className={'tab' + (range === r ? ' on' : '')} onClick={() => setRange(r)}>{r}</button>))}
          </div>
          <button type="button" className="btn2" onClick={() => go('applications')}>View all applications</button>
          {canAdd && <button type="button" className="btn" onClick={() => go('newCustomer')}>+ Add customer</button>}
        </div>
      </header>
      <section className="kpis" aria-label="Key numbers">
        {DATA[range].map(([l, v, n]) => (<div className="kpi" key={l}><span className="l">{l}</span><span className="v">{v}</span><span className="n">{n}</span></div>))}
      </section>
      <div className="row">
        <section className="card" style={{ flex: '1 1 300px' }}>
          <h2 className="h2">Pipeline by stage (live)</h2>
          {counts.map(([s, c]) => (
            <div key={s} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="kv"><span>{s}</span><b>{c}</b></div>
              <div className="bar-bg"><div className="bar" style={{ width: (c / max) * 100 + '%' }} /></div>
            </div>
          ))}
        </section>
        <section className="card" style={{ flex: '2 1 480px', minWidth: 0 }}>
          <div className="head" style={{ alignItems: 'baseline' }}><h2 className="h2">Needs attention</h2><button type="button" className="link-btn" style={{ color: '#2F5BEA', fontSize: 14 }} onClick={() => go('applications')}>See queue</button></div>
          <div className="scroll">
            <table className="tbl" style={{ minWidth: 560 }}>
              <thead><tr><th>Application</th><th>Issue</th><th>Stage</th><th><span className="sr">Action</span></th></tr></thead>
              <tbody>
                {attention.map((a) => (
                  <tr key={a.id}>
                    <td><b>{a.name}</b><div className="sub" style={{ fontSize: 12 }}>{a.id} · {a.product}</div></td>
                    <td style={{ color: '#344054' }}>{issue[a.stage]}</td>
                    <td><Pill text={a.stage} /></td>
                    <td className="r"><button type="button" className="btn2 sm" onClick={() => openApp(a.id)}>Open</button></td>
                  </tr>
                ))}
                {!attention.length && <tr><td colSpan={4} className="sub">Nothing needs attention right now.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

/* =========================== APPLICATIONS =========================== */

function Applications({ apps, openApp, rmView }) {
  const [stage, setStage] = useState('All');
  const [q, setQ] = useState('');
  const STAGES = rmView ? ['All', 'With bank', 'Sanctioned'] : ['All', 'New', 'Docs pending', 'Verified', 'With bank', 'Sanctioned', 'Disbursed', 'Rejected'];
  const needle = q.trim().toLowerCase();
  const rows = apps.filter((a) => (stage === 'All' || a.stage === stage) && (!needle || a.name.toLowerCase().includes(needle) || a.id.toLowerCase().includes(needle)));

  return (
    <>
      <header className="head">
        <div><p className="sub">{rmView ? 'Files sent to your bank' : 'All customer files'} · Sample data</p><h1 className="h1">{rmView ? 'Assigned files' : 'Applications'}</h1></div>
        <div className="field"><label htmlFor="search">Search by name or ID</label><input id="search" type="search" className="input" style={{ width: 280, maxWidth: '100%' }} placeholder="e.g. Rahul or LN-24081" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </header>
      <div className="row" role="group" aria-label="Filter by stage" style={{ gap: 8 }}>
        {STAGES.map((s) => (
          <button key={s} type="button" aria-pressed={stage === s} className={'chip' + (stage === s ? ' on' : '')} onClick={() => setStage(s)}>
            {s} · {s === 'All' ? apps.length : apps.filter((a) => a.stage === s).length}
          </button>
        ))}
      </div>
      <section className="card" style={{ padding: '8px 20px' }}>
        <div className="scroll">
          <table className="tbl" style={{ minWidth: 820 }}>
            <thead><tr><th>Applicant</th><th>Loan</th><th className="r">Amount</th><th>Stage</th><th>Assigned to</th><th>Updated</th><th><span className="sr">Action</span></th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td><b>{a.name}</b><div className="sub" style={{ fontSize: 12 }}>{a.id} · {a.city}</div></td>
                  <td style={{ color: '#344054' }}>{a.product}</td>
                  <td className="r">{inr(a.amount)}</td>
                  <td><Pill text={a.stage} /></td>
                  <td style={{ color: '#344054' }}>{a.owner}</td>
                  <td className="sub">{a.updated}</td>
                  <td className="r"><button type="button" className="btn2 sm" onClick={() => openApp(a.id)}>Open</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <p className="sub" style={{ textAlign: 'center', padding: '24px 0', fontSize: 14 }}>No applications match this filter.</p>}
      </section>
    </>
  );
}

/* ======================== APPLICATION DETAIL ======================== */

const STAGE_INDEX = { New: 0, 'Docs pending': 0, Verified: 1, Rejected: 1, 'With bank': 2, Sanctioned: 3, Disbursed: 4 };
const INDEX_STAGE = ['Docs pending', 'Verified', 'With bank', 'Sanctioned', 'Disbursed'];

function ApplicationDetail({ app, back, onStage, onDisbursed, goCommissions, canSeeCommissions }) {
  const start = STAGE_INDEX[app.stage] ?? 0;
  const [stage, setStage] = useState(start);
  const [bank, setBank] = useState(start >= 2 ? 'A' : null);
  const [rejected, setRejected] = useState(app.stage === 'Rejected' ? ['B'] : []);
  const [banner, setBanner] = useState(app.stage === 'Rejected' ? { text: 'Partner Bank B rejected this file. Choose the next eligible bank, no re-upload needed.', tone: 'bad' } : null);
  const [docs, setDocs] = useState([
    { name: 'PAN card', source: 'Verified via NSDL check', status: 'Verified' },
    { name: 'Aadhaar', source: 'eKYC via DigiLocker', status: 'Verified' },
    { name: 'Salary slips (3 months)', source: 'Uploaded by customer', status: start > 0 ? 'Verified' : 'Pending' },
    { name: 'Bank statement (6 months)', source: 'Fetched via Account Aggregator', status: start > 0 ? 'Verified' : 'Pending' },
  ]);
  const [log, setLog] = useState([
    { text: 'Credit report pulled with customer consent', time: 'Today, 09:14' },
    { text: 'Application submitted', time: 'Today, 09:10' },
  ]);
  const add = (text) => setLog((l) => [{ text, time: nowTime() }, ...l]);
  const move = (i) => { setStage(i); onStage(app.id, INDEX_STAGE[i]); };

  const tenure = 36;
  const bankRows = BANKS.map((b) => {
    const ok = b.id !== 'D';
    const rej = rejected.includes(b.id);
    return { ...b, ok, rej, emi: ok ? inr(emiOf(app.amount, b.rate, tenure)) : '–' };
  });
  const sel = BANKS.find((b) => b.id === bank);
  const allOk = docs.every((d) => d.status === 'Verified');
  const TONE = { info: ['#EEF4FF', '#3538CD'], good: ['#ECFDF3', '#067647'], bad: ['#FEF3F2', '#B42318'] };
  const DOC = { Verified: ['#ECFDF3', '#067647'], Pending: ['#FFFAEB', '#B54708'], 'Re-upload requested': ['#FEF3F2', '#B42318'] };
  const STEPS = ['Document review', 'Verified', 'With bank', 'Sanctioned', 'Disbursed'];

  return (
    <>
      <button type="button" className="link-btn" style={{ color: '#2F5BEA', fontSize: 14, alignSelf: 'flex-start' }} onClick={back}>← Back to applications</button>
      <header className="head">
        <div>
          <p className="sub">{app.id} · Sample data</p>
          <h1 className="h1">{app.name}</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: '#344054' }}>{app.product} · {inr(app.amount)} · {tenure} months · Assigned to {app.owner}</p>
        </div>
        <Pill text={INDEX_STAGE[stage] === 'Verified' && rejected.length ? 'Rejected' : INDEX_STAGE[stage]} />
      </header>

      <ol aria-label="Application progress" className="card" style={{ listStyle: 'none', margin: 0, flexDirection: 'row', flexWrap: 'wrap', gap: '12px 28px', padding: '16px 20px' }}>
        {STEPS.map((label, i) => {
          const done = i < stage || stage === 4;
          const cur = i === stage && stage !== 4;
          return (
            <li key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: done ? '#067647' : cur ? '#2F5BEA' : '#F2F4F7', color: done || cur ? '#fff' : '#475467' }}>{done ? '✓' : i + 1}</span>
              <span style={{ fontSize: 14, fontWeight: cur ? 600 : 500, color: done || cur ? '#101828' : '#475467' }}>{label}</span>
            </li>
          );
        })}
      </ol>

      {banner && <div role="status" className="banner" style={{ background: TONE[banner.tone][0], color: TONE[banner.tone][1], borderColor: TONE[banner.tone][1] }}>{banner.text}</div>}

      <div className="row" style={{ gap: 20 }}>
        <div style={{ flex: '2 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card" style={{ gap: 4 }}>
            <h2 className="h2" style={{ marginBottom: 8 }}>Documents and KYC</h2>
            {docs.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid #EAECF0' }}>
                <div><div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div><div className="sub" style={{ fontSize: 12 }}>{d.source}</div></div>
                <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                  <Pill text={d.status} colors={DOC[d.status]} />
                  {stage === 0 && d.status !== 'Verified' && (
                    <>
                      <button type="button" className="btn sm" onClick={() => { setDocs(docs.map((x, j) => (j === i ? { ...x, status: 'Verified' } : x))); add(d.name + ' approved'); }}>Approve</button>
                      <button type="button" className="btn2 sm" onClick={() => { setDocs(docs.map((x, j) => (j === i ? { ...x, status: 'Re-upload requested' } : x))); add('Re-upload requested: ' + d.name + ' (customer notified)'); }}>Request re-upload</button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {stage === 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #EAECF0' }}>
                <span className="sub">Approve every document to run bank matching.</span>
                <button type="button" className="btn" disabled={!allOk} onClick={() => { move(1); add('File verified, bank matching found 3 eligible partners'); setBanner({ text: 'Verified. Pick a bank from the eligible list to submit the file.', tone: 'info' }); }}>Mark verified and match banks</button>
              </div>
            )}
          </section>

          <section className="card">
            <div className="head" style={{ alignItems: 'baseline' }}><h2 className="h2">Eligible banks</h2><span className="sub">{stage === 1 ? 'Select a bank to submit the file' : 'Matched from each bank\u2019s policy rules'}</span></div>
            {bankRows.map((b) => {
              const pickable = b.ok && !b.rej && stage === 1;
              const picked = bank === b.id;
              let note = b.ok ? 'All policy rules met' : 'Not eligible: minimum income ₹1,00,000';
              let noteColor = b.ok ? '#475467' : '#B42318';
              if (b.rej) { note = 'Rejected this file'; noteColor = '#B42318'; }
              else if (b.ok && stage === 0) note = 'Shown after verification';
              else if (picked && stage > 1) { note = 'File submitted here'; noteColor = '#067647'; }
              return (
                <button key={b.id} type="button" disabled={!pickable} aria-pressed={picked} onClick={() => setBank(b.id)}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', width: '100%', textAlign: 'left', padding: '14px 16px', borderRadius: 10, border: picked ? '2px solid #2F5BEA' : '1px solid #D0D5DD', background: picked ? '#EEF4FF' : pickable ? '#fff' : '#F9FAFB', color: '#101828', fontSize: 14, cursor: pickable ? 'pointer' : 'default' }}>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b>{b.name}</b><span style={{ fontSize: 12, color: noteColor }}>{note}</span></span>
                  <span style={{ display: 'flex', gap: 20, fontVariantNumeric: 'tabular-nums', color: b.ok ? '#101828' : '#475467' }}>
                    <span>{b.ok ? b.rate.toFixed(2) + '% p.a.' : '–'}</span><span>EMI {b.emi}</span><span>Fee {b.ok ? b.fee : '–'}</span>
                  </span>
                </button>
              );
            })}
            {stage === 1 && sel && !rejected.includes(bank) && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => { move(2); add('File submitted to ' + sel.name); setBanner({ text: 'Submitted to ' + sel.name + '. Customer notified by SMS and app.', tone: 'info' }); }}>Submit file to {sel.name}</button>
              </div>
            )}
          </section>

          {stage === 2 && sel && (
            <section className="card">
              <h2 className="h2">Bank decision · {sel.name}</h2>
              <p style={{ margin: 0, fontSize: 14, color: '#344054' }}>Record the bank's response when it arrives. In the live product this updates from the bank API or the RM's portal.</p>
              <div className="row" style={{ gap: 8 }}>
                <button type="button" className="btn green" onClick={() => { move(3); add(sel.name + ' sanctioned ' + inr(app.amount)); setBanner({ text: sel.name + ' sanctioned the loan. Sanction letter and key fact statement sent to the customer.', tone: 'good' }); }}>Record sanction</button>
                <button type="button" className="btn2 red" onClick={() => { setRejected([...rejected, bank]); setBank(null); move(1); onStage(app.id, 'Rejected'); add(sel.name + ' rejected the file'); setBanner({ text: sel.name + ' rejected the file. Choose the next eligible bank, no re-upload needed.', tone: 'bad' }); }}>Record rejection</button>
              </div>
            </section>
          )}

          {stage === 3 && (
            <section className="card">
              <h2 className="h2">Sanctioned, awaiting disbursement</h2>
              <p style={{ margin: 0, fontSize: 14, color: '#344054' }}>Sanction letter and key fact statement shared with the customer. Customer e-sign and EMI mandate complete.</p>
              <div><button type="button" className="btn" onClick={() => {
                const b = sel || BANKS[0];
                move(4); add(inr(app.amount) + ' disbursed by ' + b.name + ' to customer account');
                onDisbursed({ id: app.id, name: app.name, bank: b.name, amount: app.amount, rate: b.commission });
                setBanner({ text: 'Disbursed. Commission entry added for ' + b.name + '.', tone: 'good' });
              }}>Confirm disbursement</button></div>
            </section>
          )}

          {stage === 4 && (
            <section className="card" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><h2 className="h2">Disbursed</h2><p style={{ margin: '4px 0 0', fontSize: 14, color: '#344054' }}>Paid by the bank directly to the customer's account. Commission entry created.</p></div>
              {canSeeCommissions && <button type="button" className="btn dark" onClick={goCommissions}>View commissions</button>}
            </section>
          )}
        </div>

        <aside style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card" style={{ gap: 10 }}>
            <h2 className="h2">Applicant profile</h2>
            {[['Mobile', '+91 98XXX X4410'], ['Employment', 'Salaried'], ['Monthly income', '₹78,000'], ['Existing EMIs', '₹12,000'], ['Credit score', '742'], ['City', app.city]].map(([k, v]) => (
              <div className="kv" key={k}><span>{k}</span><span style={{ fontWeight: 500 }}>{v}</span></div>
            ))}
            <p style={{ margin: '6px 0 0', padding: '10px 12px', borderRadius: 8, background: '#ECFDF3', color: '#067647', fontSize: 13 }}>Consent logged for bureau pull and data sharing</p>
          </section>
          <section className="card">
            <h2 className="h2">Activity</h2>
            {log.map((l, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingLeft: 12, borderLeft: '2px solid #D0D5DD' }}>
                <span style={{ fontSize: 14 }}>{l.text}</span><span className="sub" style={{ fontSize: 12 }}>{l.time}</span>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </>
  );
}

/* =========================== NEW CUSTOMER =========================== */

const EMPTY_FORM = { name: '', mobile: '', pan: '', age: '', city: '', employer: '', income: '', emi: '', amount: '', tenure: '36', score: '', empType: 'Salaried', loanType: 'Personal loan' };
const SAMPLE = { name: 'Rahul Mehta', mobile: '9876504410', pan: 'ABCPM1234K', age: '31', city: 'Ahmedabad', employer: 'Shivam Infotech Pvt Ltd', income: '78000', emi: '12000', amount: '500000', tenure: '36', empType: 'Salaried', loanType: 'Personal loan' };

function NewCustomer({ onCreate }) {
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState('manual');
  const [f, setF] = useState(EMPTY_FORM);
  const [src, setSrc] = useState({});
  const [voice, setVoice] = useState('idle');
  const [pdf, setPdf] = useState('idle');
  const [fileName, setFileName] = useState('');
  const [docs, setDocs] = useState({ pan: '', aadhaar: '', salary: '', statement: '' });
  const [kept, setKept] = useState({});
  const [err, setErr] = useState('');
  const [pick, setPick] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const merge = (vals, tag) => {
    setF((cur) => ({ ...cur, ...vals }));
    setSrc((cur) => { const n = { ...cur }; Object.keys(vals).forEach((k) => { n[k] = tag; }); return n; });
    setErr('');
  };
  const startVoice = () => {
    clearTimeout(timer.current);
    setVoice('listening');
    timer.current = setTimeout(() => {
      const { pan, age, ...spoken } = SAMPLE;
      merge(spoken, 'Voice');
      setVoice('done');
    }, 2500);
  };
  const startPdf = (name) => {
    clearTimeout(timer.current);
    setPdf('reading');
    setFileName(name);
    timer.current = setTimeout(() => {
      merge(SAMPLE, 'PDF');
      setPdf('done');
      setDocs({ pan: 'From ' + name + ' · page 2', aadhaar: 'From ' + name + ' · page 3', salary: 'From ' + name + ' · pages 4–6', statement: 'From ' + name + ' · pages 7–12' });
    }, 2200);
  };
  const reset = () => { clearTimeout(timer.current); setStep(1); setMode('manual'); setF(EMPTY_FORM); setSrc({}); setVoice('idle'); setPdf('idle'); setFileName(''); setDocs({ pan: '', aadhaar: '', salary: '', statement: '' }); setKept({}); setErr(''); setPick(null); };

  const num = (v) => Number(v) || 0;
  const FIELDS = [['name', 'Full name', 'text'], ['mobile', 'Mobile number', 'tel'], ['pan', 'PAN', 'text'], ['age', 'Age', 'number'], ['city', 'City', 'text'], ['employer', 'Employer / business', 'text'], ['income', 'Monthly income (₹)', 'number'], ['emi', 'Existing EMIs per month (₹)', 'number'], ['amount', 'Loan amount (₹)', 'number'], ['tenure', 'Tenure (months)', 'number'], ['score', 'Credit score', 'number']];
  const DOCS = [['pan', 'PAN card'], ['aadhaar', 'Aadhaar (eKYC)'], ['salary', 'Salary slips (3 months)'], ['statement', 'Bank statement (6 months)']];
  const CHECKS = [
    ['pan', 'name', 'Name on PAN', 'Rahul Mehta', (v) => String(v).trim().toLowerCase() === 'rahul mehta', (v) => v || '–'],
    ['aadhaar', 'age', 'Age from Aadhaar date of birth', '31', (v) => num(v) === 31, (v) => v || '–'],
    ['salary', 'income', 'Net salary on payslips', '78000', (v) => Math.abs(num(v) - 78000) / 78000 <= 0.05, (v) => inr(v)],
    ['statement', 'emi', 'EMI debits in bank statement', '14500', (v) => num(v) === 14500, (v) => inr(v)],
  ];
  const checks = CHECKS.filter(([d]) => docs[d]).map(([d, k, label, docVal, test, fmt]) => {
    const ok = test(f[k]);
    const isKept = !ok && kept[k] === f[k];
    return { k, label, docVal, entered: fmt(f[k]), found: fmt(docVal), ok, isKept, settled: ok || isKept };
  });
  const canMatch = DOCS.every(([k]) => docs[k]) && checks.every((c) => c.settled);

  const results = useMemo(() => {
    const P = num(f.amount), n = num(f.tenure) || 1, inc = num(f.income), ex = num(f.emi), age = num(f.age), score = num(f.score);
    const adj = f.loanType === 'Home loan' ? -2 : f.loanType === 'Business loan' ? 1.5 : 0;
    return BANKS.map((b) => {
      const rate = b.rate + adj, r = rate / 1200, g = Math.pow(1 + r, n);
      const emi = (P * r * g) / (g - 1);
      const foir = inc ? ((ex + emi) / inc) * 100 : 999;
      const maxEmi = Math.max(0, (inc * b.foir) / 100 - ex);
      const maxAmt = Math.floor((maxEmi * (g - 1)) / (r * g) / 10000) * 10000;
      const rules = [
        ['Credit score', score >= b.score, 'min ' + b.score],
        ['Monthly income', inc >= b.income, 'min ' + inr(b.income)],
        ['FOIR', foir <= b.foir, Math.round(foir) + '% / ' + b.foir + '%'],
        ['Age at maturity', age >= b.minAge && age + n / 12 <= b.maxAge, b.minAge + '–' + b.maxAge],
        ['City', !b.cities || b.cities.includes(String(f.city).trim()), b.cities ? 'listed cities' : 'pan-India'],
        ['Employment', b.emp.includes(f.empType), b.emp.length > 1 ? 'any' : 'salaried only'],
      ];
      const passed = rules.filter((x) => x[1]).length;
      return { ...b, rate, emi, maxAmt, rules, passed, eligible: passed === rules.length };
    }).sort((a, b) => b.eligible - a.eligible || a.rate - b.rate);
  }, [f]);
  const picked = results.find((b) => b.id === pick && b.eligible);

  const toReview = () => {
    const need = [['name', 'name'], ['mobile', 'mobile'], ['age', 'age'], ['city', 'city'], ['income', 'monthly income'], ['amount', 'loan amount'], ['score', 'credit score']].filter(([k]) => !String(f[k]).trim()).map((x) => x[1]);
    if (need.length) return setErr('Add ' + need.join(', ') + ' to continue.');
    setErr(''); setStep(2);
  };

  return (
    <>
      <header className="head">
        <div><p className="sub">Capture a walk-in or phone customer · Sample data</p><h1 className="h1">Add customer and match banks</h1></div>
        <button type="button" className="btn2" onClick={reset}>Start over</button>
      </header>
      <ol aria-label="Steps" className="card" style={{ listStyle: 'none', margin: 0, flexDirection: 'row', flexWrap: 'wrap', gap: '12px 32px', padding: '16px 20px' }}>
        {['Customer details', 'Document review', 'Bank match'].map((label, i) => {
          const done = i + 1 < step, cur = i + 1 === step;
          return (
            <li key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: done ? '#067647' : cur ? '#2F5BEA' : '#F2F4F7', color: done || cur ? '#fff' : '#475467' }}>{done ? '✓' : i + 1}</span>
              <span style={{ fontSize: 14, fontWeight: cur ? 600 : 500, color: done || cur ? '#101828' : '#475467' }}>{label}</span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <>
          <section className="card" style={{ gap: 16 }}>
            <div className="tabs" role="tablist" aria-label="Entry method">
              {[['manual', 'Type details'], ['voice', 'Voice entry'], ['pdf', 'Import PDF']].map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={mode === id} className={'tab' + (mode === id ? ' on' : '')} onClick={() => setMode(id)}>{label}</button>
              ))}
            </div>
            {mode === 'manual' && <p style={{ margin: 0, fontSize: 14, color: '#344054' }}>Type the customer's details in the form below. Every field can also be corrected after voice entry or PDF import.</p>}
            {mode === 'voice' && (
              <>
                <div className="row" style={{ alignItems: 'center', gap: 20 }}>
                  {voice !== 'listening' ? (
                    <button type="button" className="btn" style={{ minHeight: 56, borderRadius: 999, padding: '0 22px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 10 }} onClick={startVoice}>
                      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></svg>
                      Start speaking
                    </button>
                  ) : (
                    <span role="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minHeight: 56, padding: '0 22px', borderRadius: 999, background: '#FEF3F2', color: '#B42318', fontSize: 15, fontWeight: 600 }}>
                      <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: '50%', background: '#B42318' }} />Listening… speak in English, Hindi or Gujarati
                    </span>
                  )}
                  <p style={{ margin: 0, flex: '1 1 280px', fontSize: 14, color: '#344054' }}>Say the customer's name, mobile, job, monthly income, existing EMIs, loan type, amount and city. Fields fill in as you speak.</p>
                </div>
                {voice === 'done' && (
                  <div style={{ padding: '14px 16px', borderRadius: 10, background: '#F9FAFB', border: '1px solid #EAECF0', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#475467' }}>Transcript</span>
                    <span style={{ fontSize: 14, lineHeight: 1.6 }}>Customer name Rahul Mehta, mobile 98765 04410. He is salaried at Shivam Infotech, monthly income seventy-eight thousand, existing EMI twelve thousand. Needs a personal loan of five lakh for three years. Lives in Ahmedabad.</span>
                    <span style={{ fontSize: 13, color: '#067647' }}>10 fields filled from voice. PAN, age and credit score still need adding.</span>
                  </div>
                )}
              </>
            )}
            {mode === 'pdf' && (
              <>
                <div className="row" style={{ alignItems: 'center', padding: 20, border: '1px dashed #98A2B3', borderRadius: 12, background: '#F9FAFB' }}>
                  <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label htmlFor="pdf" style={{ fontSize: 14, fontWeight: 600 }}>Customer file (PDF)</label>
                    <span className="sub">One combined PDF with application form, PAN, Aadhaar, salary slips and bank statement. Details and documents are pulled out automatically.</span>
                  </div>
                  <input id="pdf" type="file" accept="application/pdf" onChange={(e) => { const file = e.target.files && e.target.files[0]; startPdf(file ? file.name : 'customer-file.pdf'); }} />
                  <button type="button" className="btn2" onClick={() => startPdf('rahul-mehta-loan-file.pdf')}>Use sample PDF</button>
                </div>
                {pdf === 'reading' && <p role="status" style={{ margin: 0, fontSize: 14, color: '#3538CD' }}>Reading {fileName}… extracting details and splitting documents.</p>}
                {pdf === 'done' && <p role="status" className="banner" style={{ margin: 0, background: '#ECFDF3', color: '#067647', borderColor: '#ABEFC6' }}>{fileName}: 12 fields extracted and 4 documents found (PAN, Aadhaar, salary slips, bank statement).</p>}
              </>
            )}
          </section>

          <section className="card" style={{ gap: 16 }}>
            <div className="head" style={{ alignItems: 'center' }}>
              <h2 className="h2">Customer details</h2>
              <button type="button" className="btn2 sm" onClick={() => merge({ score: '742' }, 'Bureau')}>Fetch credit score (consent by OTP)</button>
            </div>
            <div className="grid-fields">
              {FIELDS.map(([k, label, type]) => (
                <div className="field" key={k}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <label htmlFor={'f-' + k}>{label}</label>
                    {src[k] && <span className="pill" style={{ background: '#EEF4FF', color: '#3538CD', fontSize: 11 }}>{src[k]}</span>}
                  </div>
                  <input id={'f-' + k} type={type} className="input" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setErr(''); }} />
                </div>
              ))}
              <div className="field"><label htmlFor="emp">Employment type</label>
                <select id="emp" className="input" value={f.empType} onChange={(e) => setF({ ...f, empType: e.target.value })}><option>Salaried</option><option>Self-employed</option></select>
              </div>
              <div className="field"><label htmlFor="lt">Loan type</label>
                <select id="lt" className="input" value={f.loanType} onChange={(e) => setF({ ...f, loanType: e.target.value })}><option>Personal loan</option><option>Home loan</option><option>Business loan</option></select>
              </div>
            </div>
            {err && <p role="alert" className="err">{err}</p>}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="btn" onClick={toReview}>Continue to document review</button></div>
          </section>
        </>
      )}

      {step === 2 && (
        <div className="row" style={{ gap: 20 }}>
          <section className="card" style={{ flex: '1 1 320px', minWidth: 0, gap: 4 }}>
            <h2 className="h2" style={{ marginBottom: 8 }}>Documents</h2>
            {DOCS.map(([k, label]) => (
              <div key={k} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid #EAECF0' }}>
                <div><div style={{ fontSize: 14, fontWeight: 600 }}>{label}</div><div className="sub" style={{ fontSize: 12 }}>{docs[k] || 'Not received yet'}</div></div>
                {docs[k] ? <Pill text="Received" colors={['#ECFDF3', '#067647']} /> : <button type="button" className="btn2 sm" onClick={() => setDocs({ ...docs, [k]: 'Uploaded by ops' })}>Upload</button>}
              </div>
            ))}
          </section>
          <section className="card" style={{ flex: '2 1 480px', minWidth: 0 }}>
            <h2 className="h2">Details checked against documents</h2>
            {!checks.length && <p className="sub" style={{ fontSize: 14 }}>Upload documents to start the cross-check.</p>}
            {checks.map((c) => (
              <div key={c.k} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid #EAECF0' }}>
                <div style={{ flex: '1 1 260px' }}><div style={{ fontSize: 14, fontWeight: 600 }}>{c.label}</div><div className="sub">Entered: {c.entered} · In document: {c.found}</div></div>
                <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                  <Pill text={c.ok ? 'Match' : c.isKept ? 'Kept by ops' : 'Mismatch'} colors={c.ok ? ['#ECFDF3', '#067647'] : c.isKept ? ['#EEF4FF', '#3538CD'] : ['#FEF3F2', '#B42318']} />
                  {!c.settled && (
                    <>
                      <button type="button" className="btn sm" onClick={() => { setF({ ...f, [c.k]: c.docVal }); setSrc({ ...src, [c.k]: 'Document' }); }}>Use document value</button>
                      <button type="button" className="btn2 sm" onClick={() => setKept({ ...kept, [c.k]: f[c.k] })}>Keep entered value</button>
                    </>
                  )}
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #EAECF0' }}>
              <button type="button" className="btn2" onClick={() => setStep(1)}>Back</button>
              <button type="button" className="btn" disabled={!canMatch} onClick={() => { setPick(null); setStep(3); }}>Match with bank policies</button>
            </div>
          </section>
        </div>
      )}

      {step === 3 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="head" style={{ alignItems: 'baseline' }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{results.filter((r) => r.eligible).length} of 4 partner banks can offer this loan</h2>
            <span className="sub">{f.name} · {f.loanType} · {inr(f.amount)} · {f.tenure} months</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16 }}>
            {results.map((b) => {
              const on = pick === b.id;
              return (
                <article key={b.id} className="card" style={{ border: on ? '2px solid #2F5BEA' : '1px solid #EAECF0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                    <div><h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{b.name}</h3><p className="sub" style={{ fontSize: 12, marginTop: 2 }}>{b.passed} of 6 rules met</p></div>
                    <Pill text={b.eligible ? 'Eligible' : 'Not eligible'} colors={b.eligible ? ['#ECFDF3', '#067647'] : ['#FEF3F2', '#B42318']} />
                  </div>
                  <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '8px 12px', fontSize: 13 }}>
                    {[['Interest', b.rate.toFixed(2) + '%'], ['EMI', inr(b.emi)], ['Processing fee', b.fee], ['Max eligible', inr(b.maxAmt)]].map(([k, v]) => (
                      <div key={k}><dt style={{ color: '#475467' }}>{k}</dt><dd style={{ margin: '2px 0 0', fontWeight: 600 }}>{v}</dd></div>
                    ))}
                  </dl>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
                    {b.rules.map(([label, ok, detail]) => (
                      <li key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><span style={{ color: '#344054' }}>{label}</span><span style={{ fontWeight: 600, color: ok ? '#067647' : '#B42318' }}>{ok ? '✓' : '✗'} {detail}</span></li>
                    ))}
                  </ul>
                  {b.eligible && (
                    <button type="button" aria-pressed={on} onClick={() => setPick(b.id)} style={{ marginTop: 'auto', minHeight: 44, borderRadius: 8, border: '1px solid #2F5BEA', background: on ? '#2F5BEA' : '#fff', color: on ? '#fff' : '#2F5BEA', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                      {on ? 'Selected' : 'Select this bank'}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          <div className="head" style={{ alignItems: 'center' }}>
            <button type="button" className="btn2" onClick={() => setStep(2)}>Back to review</button>
            {picked && <button type="button" className="btn dark" onClick={() => onCreate({ name: f.name, city: f.city, product: f.loanType, amount: num(f.amount) })}>Create application with {picked.name}</button>}
          </div>
        </section>
      )}
    </>
  );
}

/* =========================== BANK PARTNERS =========================== */

function BankPartners({ go, canEditRules }) {
  const [showForm, setShowForm] = useState(false);
  const [off, setOff] = useState(['D']);
  const P = [
    ['A', 'Partner Bank A', 'Bank', 'Mar 2027', 'Personal, Home, LAP', 'API', '0.8% – 1.2%', '42'],
    ['B', 'Partner Bank B', 'Bank', 'Dec 2026', 'Personal, Business', 'Partner portal', '1.0%', '31'],
    ['C', 'Partner NBFC C', 'NBFC', 'Aug 2027', 'Personal, Vehicle, Business', 'API', '1.5%', '27'],
    ['D', 'Partner Bank D', 'Bank', 'Jan 2027', 'Home, LAP', 'Relationship manager (email)', '0.5%', '4'],
  ];
  return (
    <>
      <header className="head">
        <div><p className="sub">Banks and NBFCs your agency is authorised with · Sample data</p><h1 className="h1">Bank partners</h1></div>
        <button type="button" className="btn" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Add partner'}</button>
      </header>
      {showForm && (
        <section className="card" aria-label="Add partner" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16, alignItems: 'end' }}>
          <div className="field"><label htmlFor="pn">Partner name</label><input id="pn" className="input" placeholder="e.g. Partner Bank E" /></div>
          <div className="field"><label htmlFor="pt">Type</label><select id="pt" className="input"><option>Bank</option><option>NBFC</option></select></div>
          <div className="field"><label htmlFor="pi">Integration</label><select id="pi" className="input"><option>API</option><option>Partner portal</option><option>Relationship manager (email)</option></select></div>
          <div className="field"><label htmlFor="pa">Authorisation document</label><input id="pa" type="file" /></div>
          <button type="button" className="btn dark" onClick={() => setShowForm(false)}>Save partner</button>
        </section>
      )}
      <section aria-label="Partners" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
        {P.map(([id, name, type, valid, products, integration, commission, files]) => {
          const isOff = off.includes(id);
          return (
            <article key={id} className="card" style={{ gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                <div><h2 className="h2">{name}</h2><p className="sub" style={{ marginTop: 2 }}>{type} · Agreement valid till {valid}</p></div>
                <button type="button" aria-pressed={!isOff} onClick={() => setOff(isOff ? off.filter((x) => x !== id) : [...off, id])}
                  style={{ minHeight: 36, padding: '0 12px', borderRadius: 999, border: '1px solid ' + (isOff ? '#344054' : '#067647'), background: isOff ? '#F2F4F7' : '#ECFDF3', color: isOff ? '#344054' : '#067647', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                  {isOff ? 'Paused' : 'Active'}
                </button>
              </div>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '10px 16px', fontSize: 13 }}>
                {[['Products', products], ['Integration', integration], ['Commission', commission], ['Files this month', files]].map(([k, v]) => (
                  <div key={k}><dt style={{ color: '#475467' }}>{k}</dt><dd style={{ margin: '2px 0 0', fontWeight: 500 }}>{v}</dd></div>
                ))}
              </dl>
              {canEditRules && <button type="button" className="link-btn" style={{ color: '#2F5BEA', fontSize: 14, alignSelf: 'flex-start' }} onClick={() => go('policy')}>Edit policy rules</button>}
            </article>
          );
        })}
      </section>
    </>
  );
}

/* ============================ POLICY RULES ============================ */

function BankPolicy({ go }) {
  const [product, setProduct] = useState('Personal loan');
  const [tested, setTested] = useState(false);
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState({
    'Personal loan': { score: 700, income: 25000, foir: 50, minAge: 21, maxAge: 58, exp: 1 },
    'Home loan': { score: 720, income: 35000, foir: 55, minAge: 21, maxAge: 65, exp: 2 },
    'Business loan': { score: 680, income: 50000, foir: 60, minAge: 25, maxAge: 65, exp: 3 },
  });
  const v = values[product];
  const DEF = [['score', 'Minimum credit score', ''], ['income', 'Minimum monthly income', '₹'], ['foir', 'Maximum FOIR', '%'], ['minAge', 'Minimum age', 'years'], ['maxAge', 'Maximum age at maturity', 'years'], ['exp', 'Minimum work experience', 'years']];
  const A = { score: 742, income: 78000, foir: 36, age: 31, maturity: 34, exp: 4 };
  const checks = [
    ['Credit score', A.score >= v.score],
    ['Monthly income', A.income >= v.income],
    ['FOIR', A.foir <= v.foir],
    ['Age at maturity', A.age >= v.minAge && A.maturity <= v.maxAge],
    ['Work experience', A.exp >= v.exp],
    ['City (Ahmedabad)', true],
  ];
  const pass = checks.every((c) => c[1]);
  const chip = (t, tint) => <span key={t} style={{ padding: '6px 12px', borderRadius: 999, background: tint ? '#EEF4FF' : '#F2F4F7', color: tint ? '#3538CD' : '#101828', fontSize: 13 }}>{t}</span>;

  return (
    <>
      <button type="button" className="link-btn" style={{ color: '#2F5BEA', fontSize: 14, alignSelf: 'flex-start' }} onClick={() => go('partners')}>← Back to bank partners</button>
      <header className="head">
        <div><p className="sub">Converted from the bank's policy document · Sample values</p><h1 className="h1">Partner Bank A · policy rules</h1></div>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="btn2" onClick={() => setTested(true)}>Test against sample applicant</button>
          <button type="button" className="btn" onClick={() => setSaved(true)}>Save rules</button>
        </div>
      </header>
      <div className="tabs" role="tablist" aria-label="Loan product">
        {Object.keys(values).map((p) => (<button key={p} type="button" role="tab" aria-selected={product === p} className={'tab' + (product === p ? ' on' : '')} onClick={() => { setProduct(p); setTested(false); setSaved(false); }}>{p}</button>))}
      </div>
      {saved && <div role="status" className="banner" style={{ background: '#ECFDF3', color: '#067647', borderColor: '#067647' }}>Rules saved for {product}. New applications are matched with these values; files already submitted keep the earlier version.</div>}
      <div className="row" style={{ gap: 20 }}>
        <section className="card" style={{ flex: '2 1 480px', minWidth: 0, gap: 16 }}>
          <h2 className="h2">Eligibility rules · {product}</h2>
          <div className="grid-fields">
            {DEF.map(([key, label, unit]) => (
              <div className="field" key={key}>
                <label htmlFor={'rule-' + key}>{label}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input id={'rule-' + key} type="number" className="input" value={v[key]} onChange={(e) => { setSaved(false); setValues({ ...values, [product]: { ...v, [key]: Number(e.target.value) } }); }} />
                  <span className="sub" style={{ minWidth: 40 }}>{unit}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="field"><span className="lbl">Serviceable cities</span><div className="row" style={{ gap: 8 }}>{['Ahmedabad', 'Vadodara', 'Surat', 'Mumbai', 'Pune'].map((c) => chip(c))}</div></div>
          <div className="field"><span className="lbl">Employer categories accepted</span><div className="row" style={{ gap: 8 }}>{['Cat A, listed companies', 'Cat B, private limited', 'Government'].map((c) => chip(c, true))}</div></div>
        </section>
        <aside className="card" style={{ flex: '1 1 300px', minWidth: 0 }}>
          <h2 className="h2">Test result</h2>
          <p className="sub">Sample applicant: score 742, income ₹78,000, FOIR 36%, age 31, 4 years' experience.</p>
          {!tested ? (
            <p style={{ margin: 0, padding: 12, borderRadius: 8, background: '#F9FAFB', fontSize: 14, color: '#475467' }}>Change any value, then run the test to see if this applicant still qualifies.</p>
          ) : (
            <>
              {checks.map(([label, ok]) => (
                <div key={label} className="kv" style={{ padding: '8px 0', borderTop: '1px solid #EAECF0' }}><span style={{ color: '#101828' }}>{label}</span><b style={{ color: ok ? '#067647' : '#B42318' }}>{ok ? 'Pass' : 'Fail'}</b></div>
              ))}
              <p style={{ margin: 0, padding: 12, borderRadius: 8, fontSize: 14, fontWeight: 600, background: pass ? '#ECFDF3' : '#FEF3F2', color: pass ? '#067647' : '#B42318' }}>{pass ? 'Eligible with Partner Bank A' : 'Not eligible with these rules'}</p>
            </>
          )}
        </aside>
      </div>
    </>
  );
}

/* ============================ COMMISSIONS ============================ */

function Commissions({ rows, setRows }) {
  const [filter, setFilter] = useState('All');
  const S = { 'Pending invoice': ['#FFFAEB', '#B54708', 'Raise invoice', 'Invoiced'], Invoiced: ['#EEF4FF', '#3538CD', 'Mark received', 'Received'], Received: ['#ECFDF3', '#067647', '', ''] };
  const withComm = rows.map((r) => ({ ...r, comm: Math.round((r.amount * r.rate) / 100) }));
  const sum = (k) => withComm.filter((r) => r.status === k).reduce((a, r) => a + r.comm, 0);
  const shown = withComm.filter((r) => filter === 'All' || r.status === filter);

  return (
    <>
      <header><p className="sub">Payouts from partner banks on disbursed loans · Sample data</p><h1 className="h1">Commissions</h1></header>
      <section className="kpis" aria-label="Totals">
        {[['Pending invoice', sum('Pending invoice'), 'Raise invoices to partners'], ['Invoiced, awaiting payment', sum('Invoiced'), 'Follow up after 30 days'], ['Received', sum('Received'), 'This month']].map(([l, v, n]) => (
          <div className="kpi" key={l}><span className="l">{l}</span><span className="v">{inr(v)}</span><span className="n">{n}</span></div>
        ))}
      </section>
      <div className="row" role="group" aria-label="Filter by status" style={{ gap: 8 }}>
        {['All', 'Pending invoice', 'Invoiced', 'Received'].map((s) => (<button key={s} type="button" aria-pressed={filter === s} className={'chip' + (filter === s ? ' on' : '')} onClick={() => setFilter(s)}>{s}</button>))}
      </div>
      <section className="card" style={{ padding: '8px 20px' }}>
        <div className="scroll">
          <table className="tbl" style={{ minWidth: 860 }}>
            <thead><tr><th>Loan</th><th>Partner</th><th className="r">Disbursed</th><th className="r">Rate</th><th className="r">Commission</th><th>Status</th><th><span className="sr">Action</span></th></tr></thead>
            <tbody>
              {shown.map((r) => {
                const s = S[r.status];
                return (
                  <tr key={r.id}>
                    <td><b>{r.name}</b><div className="sub" style={{ fontSize: 12 }}>{r.id}</div></td>
                    <td style={{ color: '#344054' }}>{r.bank}</td>
                    <td className="r">{inr(r.amount)}</td>
                    <td className="r">{r.rate.toFixed(1)}%</td>
                    <td className="r"><b>{inr(r.comm)}</b></td>
                    <td><Pill text={r.status} colors={[s[0], s[1]]} /></td>
                    <td className="r">{s[2] && <button type="button" className="btn2 sm" onClick={() => setRows(rows.map((x) => (x.id === r.id ? { ...x, status: s[3] } : x)))}>{s[2]}</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!shown.length && <p className="sub" style={{ textAlign: 'center', padding: '24px 0', fontSize: 14 }}>No payouts with this status.</p>}
      </section>
    </>
  );
}
