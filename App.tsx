import { useEffect, useMemo, useState, FormEvent } from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'

type User = { name: string; email: string }
const USER_KEY = 'macrojob_demo_user'
const ACCOUNTS_KEY = 'macrojob_demo_accounts'

const Logo = () => <div className="flex items-center gap-2 font-extrabold text-xl"><span className="grid h-8 w-8 place-items-center rounded-lg bg-leaf text-white">M</span>MacroJob</div>
const btn = 'rounded-xl bg-navy px-4 py-3 font-semibold text-white disabled:opacity-50'
const input = 'w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-leaf'

function readAccounts(): User[] {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]') as User[] } catch { return [] }
}
function saveUser(user: User) {
  const accounts = readAccounts()
  const next = [...accounts.filter(a => a.email.toLowerCase() !== user.email.toLowerCase()), user]
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next))
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}
function readCurrentUser(): User | null {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') as User | null } catch { return null }
}

function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="grid min-h-screen place-items-center bg-gradient-to-br from-navy to-[#12406d] p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
      <Logo/><p className="mb-6 mt-1 text-sm text-slate-500">Small Tasks. Real Opportunities.</p>
      <h1 className="mb-4 text-2xl font-extrabold">{title}</h1>{children}</div></div>
}

function SignUp() {
  const nav = useNavigate()
  const [name, setName] = useState(''), [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return setMsg('Enter your full name and a valid email.')
    // Demo-only account: no email is sent and no real verification takes place.
    const user = { name: name.trim(), email: email.trim().toLowerCase() }
    const accounts = readAccounts()
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts.filter(a => a.email !== user.email), user]))
    nav('/login', { state: { email: user.email, signup: true } })
  }
  return <AuthShell title="Create your account">
    <form onSubmit={submit} className="space-y-3">
      <input className={input} placeholder="Full name" value={name} onChange={e => setName(e.target.value)}/>
      <input className={input} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)}/>
      <button className={btn + ' w-full'}>Create account</button>
    </form>
    {msg && <p className="mt-3 text-sm text-red-600">{msg}</p>}
    <p className="mt-4 text-xs text-slate-500">Demo mode: account details are stored only in this browser.</p>
    <p className="mt-6 text-sm">Already have an account? <Link className="font-semibold text-leaf" to="/login">Log in</Link></p>
  </AuthShell>
}

function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState(''), [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const login = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg('Enter a valid email address.')
    if (!code.trim()) return setMsg('Enter any demo code to continue.')
    const normalized = email.trim().toLowerCase()
    const account = readAccounts().find(a => a.email.toLowerCase() === normalized)
    const user = account || { name: normalized.split('@')[0], email: normalized }
    saveUser(user)
    nav('/')
  }
  return <AuthShell title="Welcome back">
    <form onSubmit={login} className="space-y-3">
      <input className={input} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)}/>
      <input className={input} placeholder="Code" value={code} onChange={e => setCode(e.target.value)}/>
      <button className={btn + ' w-full'}>Login</button>
    </form>
    {msg && <p className="mt-3 text-sm text-red-600">{msg}</p>}
    <p className="mt-4 text-xs text-slate-500">Demo mode: any non-empty code is accepted. No email verification is performed.</p>
    <p className="mt-6 text-sm">New here? <Link className="font-semibold text-leaf" to="/signup">Sign up</Link></p>
  </AuthShell>
}

type Job = { id: string; title: string; description: string; pay_per_worker: number; est_minutes: number; total_slots: number; filled_slots: number; employer_name: string }
const DEMO_JOBS: Job[] = [
  { id:'1', title:'Follow a social media page', description:'Visit a public page and follow it. Submit a short confirmation as proof.', pay_per_worker:0.20, est_minutes:2, total_slots:120, filled_slots:18, employer_name:'MacroJob Demo' },
  { id:'2', title:'Watch a short video', description:'Watch a short sample video and answer a simple question about it.', pay_per_worker:0.35, est_minutes:4, total_slots:80, filled_slots:21, employer_name:'MacroJob Demo' },
  { id:'3', title:'Website usability check', description:'Explore a demo website and share brief feedback about the experience.', pay_per_worker:0.50, est_minutes:5, total_slots:60, filled_slots:12, employer_name:'MacroJob Demo' },
  { id:'4', title:'Simple data entry practice', description:'Copy sample information into the provided demo form.', pay_per_worker:0.25, est_minutes:3, total_slots:100, filled_slots:35, employer_name:'MacroJob Demo' },
  { id:'5', title:'App experience survey', description:'Answer a few questions about a sample mobile app experience.', pay_per_worker:0.40, est_minutes:4, total_slots:75, filled_slots:9, employer_name:'MacroJob Demo' },
  { id:'6', title:'Image category task', description:'Review sample images and choose the best matching category.', pay_per_worker:0.30, est_minutes:3, total_slots:90, filled_slots:27, employer_name:'MacroJob Demo' },
]

function Jobs() {
  const [q, setQ] = useState(''), [sort, setSort] = useState('newest')
  const jobs = useMemo(() => DEMO_JOBS.filter(j => j.title.toLowerCase().includes(q.toLowerCase())).sort((a,b) => sort === 'pay' ? b.pay_per_worker-a.pay_per_worker : Number(a.id)-Number(b.id)), [q,sort])
  return <section className="mx-auto max-w-6xl p-4">
    <div className="mb-4 flex flex-wrap gap-2">
      <input className={input + ' max-w-sm'} placeholder="Search jobs" value={q} onChange={e => setQ(e.target.value)}/>
      <select className={input + ' max-w-[12rem]'} value={sort} onChange={e => setSort(e.target.value)}>
        <option value="newest">Newest</option><option value="pay">Highest paying</option></select></div>
    <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Demo tasks only — no real payments are made.</div>
    {jobs.length === 0 ? <p>No matching demo jobs found.</p> :
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{jobs.map(j => <article key={j.id} className="rounded-2xl bg-white p-5 shadow-sm">
      <span className="mb-2 inline-block rounded bg-amber-100 px-2 py-0.5 text-xs">Demo job</span>
      <h3 className="font-bold">{j.title}</h3><p className="mt-1 line-clamp-2 text-sm text-slate-600">{j.description}</p>
      <p className="mt-3 text-lg font-extrabold text-leaf">${j.pay_per_worker.toFixed(2)}</p>
      <p className="text-xs text-slate-500">{j.est_minutes} min · {j.total_slots - j.filled_slots} slots left · {j.employer_name}</p>
      <button className={btn + ' mt-3 w-full'} onClick={() => alert('This is a demo task. Real task submissions are not enabled.')}>Start task</button>
    </article>)}</div>}</section>
}

function Home({ user }: { user: User }) {
  const nav = useNavigate()
  const logout = () => { localStorage.removeItem(USER_KEY); nav('/login') }
  return <div className="min-h-screen">
    <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm"><Logo/>
      <div className="flex items-center gap-3 text-sm"><span className="hidden sm:inline">{user.name || user.email}</span>
        <button className="font-semibold text-leaf" onClick={logout}>Logout</button></div></header>
    <div className="bg-navy px-4 py-14 text-center text-white"><h1 className="mx-auto max-w-2xl text-4xl font-extrabold">Earn money online with simple micro tasks</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-300">Discover small online jobs, complete them, and get paid after review.</p></div>
    <Jobs/></div>
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => readCurrentUser())
  useEffect(() => {
    const sync = () => setUser(readCurrentUser())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return <Routes>
    <Route path="/signup" element={user ? <Navigate to="/"/> : <SignUp/>}/>
    <Route path="/login" element={user ? <Navigate to="/"/> : <Login/>}/>
    <Route path="/*" element={user ? <Home user={user}/> : <Navigate to="/signup"/>}/>
  </Routes>
}
