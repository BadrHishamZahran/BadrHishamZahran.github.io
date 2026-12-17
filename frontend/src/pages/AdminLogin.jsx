import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
export default function AdminLogin(){
 const {user,login,loading}=useAuth(); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('')
 const adminEmail=import.meta.env.VITE_ADMIN_EMAIL
 if(loading)return <div className="login-page">Checking session…</div>
 if(user && (!adminEmail || user.email?.toLowerCase()===adminEmail.toLowerCase()))return <Navigate to="/admin/dashboard" replace/>
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{const {error}=await login(email,password);if(error)throw error;if(adminEmail && email.toLowerCase()!==adminEmail.toLowerCase())throw new Error('This account is not authorized for the admin dashboard.')}catch(err){setError(err.message||'Could not sign in.')}finally{setBusy(false)}}
 return <main className="login-page"><form className="login-card" onSubmit={submit}><Link to="/" className="login-back">← Back to portfolio</Link><div className="login-mark"><i className="fa-solid fa-user-shield"/></div><span className="eyebrow">PRIVATE ACCESS</span><h1>Admin sign in</h1><p>Sign in to manage your personal portfolio.</p>{!isSupabaseConfigured&&<div className="alert">Supabase is not configured yet. Follow <code>SETUP.md</code> to connect authentication.</div>}<label>Email address<input className="form-input" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input className="form-input" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>{error&&<div className="alert error">{error}</div>}<button className="button primary full" disabled={busy||!isSupabaseConfigured}>{busy?'Signing in…':'Sign in securely'} <i className="fa-solid fa-arrow-right"/></button><small>Access is restricted by Supabase Auth and database Row Level Security.</small></form></main>
}
