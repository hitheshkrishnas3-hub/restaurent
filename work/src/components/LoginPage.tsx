import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, User, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onBack: () => void;
  onLoginSuccess: (role: string) => void;
}

export default function LoginPage({ onBack, onLoginSuccess }: LoginPageProps) {
  const { login } = useAuth();
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const formData = new URLSearchParams();
        formData.append('username', email); // OAuth2 form uses 'username' field for email
        formData.append('password', password);

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });

        if (res.ok) {
          const data = await res.json();
          // Ensure role matches what they selected (optional security check on frontend)
          if (role === 'admin' && data.role !== 'admin') {
            setError('Account is not an admin.');
            setLoading(false);
            return;
          }
          login({
            username: data.username,
            role: data.role as 'admin' | 'customer',
            token: data.access_token
          });
          onLoginSuccess(data.role);
        } else {
          const errData = await res.json();
          setError(errData.detail || 'Login failed');
        }
      } else {
        // Register (Customers only)
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password })
        });
        
        if (res.ok) {
          // Auto login after register
          const formData = new URLSearchParams();
          formData.append('username', email);
          formData.append('password', password);
          const loginRes = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData.toString()
          });
          if (loginRes.ok) {
            const data = await loginRes.json();
            login({
              username: data.username,
              role: data.role as 'admin' | 'customer',
              token: data.access_token
            });
            onLoginSuccess(data.role);
          }
        } else {
          const errData = await res.json();
          setError(errData.detail || 'Registration failed');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col md:flex-row font-sans">
      {/* Left side banner */}
      <div className="hidden md:flex md:w-1/2 bg-coffee-900 relative overflow-hidden flex-col justify-center p-12">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center mix-blend-overlay" />
        <div className="relative z-10 space-y-6 max-w-md">
          <button onClick={onBack} className="text-sand-300 hover:text-white flex items-center gap-2 font-mono text-xs uppercase tracking-widest transition-colors mb-12 cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Return to Cafe
          </button>
          <h1 className="text-4xl md:text-5xl font-serif text-sand-50 leading-tight">
            Where light, design & brewing converge.
          </h1>
          <p className="text-sand-300 font-light leading-relaxed">
            Access your artisan account to manage reservations or orchestrate the cafe experience.
          </p>
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full md:w-1/2 flex flex-col justify-center p-6 md:p-12 lg:p-24 relative bg-sand-50">
        <button onClick={onBack} className="md:hidden absolute top-6 left-6 text-coffee-800 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
          <ArrowLeft className="w-3 h-3" /> Back
        </button>

        <div className="max-w-md w-full mx-auto space-y-8">
          
          {/* Role Toggle */}
          <div className="flex p-1 bg-sand-200/50 rounded-lg p-1.5 gap-1 shadow-inner">
            <button
              onClick={() => { setRole('customer'); setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 rounded flex items-center justify-center gap-2 font-mono text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer ${role === 'customer' ? 'bg-white shadow text-coffee-900 font-bold' : 'text-sand-500 hover:text-sand-800'}`}
            >
              <User className="w-3.5 h-3.5" /> Customer
            </button>
            <button
              onClick={() => { setRole('admin'); setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 rounded flex items-center justify-center gap-2 font-mono text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer ${role === 'admin' ? 'bg-white shadow text-coffee-900 font-bold' : 'text-sand-500 hover:text-sand-800'}`}
            >
              <Shield className="w-3.5 h-3.5" /> Admin
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-sand-900">
              {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
            </h2>
            <p className="text-sm text-sand-500 font-light">
              {role === 'admin' ? 'Enter your administrative credentials.' : (mode === 'login' ? 'Enter your details to access your reservations.' : 'Join us for a seamless booking experience.')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence mode="popLayout">
              {mode === 'register' && role === 'customer' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1.5"
                >
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block ml-1">Username</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-white border border-sand-200 rounded px-4 py-3 text-sm focus:outline-none focus:border-coffee-400 focus:ring-1 focus:ring-coffee-400 transition-all"
                    placeholder="Enter your name"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block ml-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-sand-200 rounded px-4 py-3 text-sm focus:outline-none focus:border-coffee-400 focus:ring-1 focus:ring-coffee-400 transition-all"
                placeholder={role === 'admin' ? "admin@fruit.com" : "guest@fruit.com"}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block ml-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-sand-200 rounded px-4 py-3 text-sm focus:outline-none focus:border-coffee-400 focus:ring-1 focus:ring-coffee-400 transition-all"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-50 text-red-600 text-xs rounded border border-red-100 flex items-center">
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-coffee-800 hover:bg-coffee-900 text-white py-3.5 rounded font-mono text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
            >
              {loading ? 'Processing...' : (mode === 'login' ? 'Sign In' : 'Register')}
              {!loading && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </form>

          {role === 'customer' && (
            <div className="pt-6 border-t border-sand-200 text-center">
              <p className="text-xs text-sand-500">
                {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
                <button
                  onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                  className="text-coffee-600 font-medium hover:text-coffee-800 cursor-pointer"
                >
                  {mode === 'login' ? 'Create one' : 'Sign In'}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
