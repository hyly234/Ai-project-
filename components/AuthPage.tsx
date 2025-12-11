import React, { useState } from 'react';
import { Sparkles, ArrowRight, Lock, Mail, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay for realism
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      if (isLogin) {
        // Login Logic
        const storedUsers = localStorage.getItem('hunuman_users');
        const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
        
        // Simple mock hash check (btoa is not real crypto, but serves for demo)
        const user = users.find(u => u.email === email && u.passwordHash === btoa(password));
        
        if (user) {
          onLogin(user);
        } else {
          setError('Invalid email or password.');
        }
      } else {
        // Registration Logic
        if (!name || !email || !password) {
          setError('All fields are required.');
          setIsLoading(false);
          return;
        }

        const storedUsers = localStorage.getItem('hunuman_users');
        const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

        if (users.find(u => u.email === email)) {
          setError('User already exists.');
          setIsLoading(false);
          return;
        }

        const newUser: User = {
          id: Date.now().toString(),
          name,
          email,
          passwordHash: btoa(password), // Mock hashing
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
        };

        users.push(newUser);
        localStorage.setItem('hunuman_users', JSON.stringify(users));
        onLogin(newUser);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-sky-200/40 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[120px]" />

      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl border border-white/50 p-8 rounded-3xl shadow-2xl shadow-sky-900/5 relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-orange-500/20 mb-4 transform rotate-3">
            <Sparkles className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Hunuman AI</h1>
          <p className="text-slate-500">
            {isLogin ? 'Welcome back, seeker of knowledge.' : 'Join us to unlock the power of wisdom.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="relative group">
              <UserIcon className="absolute left-3 top-3.5 text-slate-400 w-5 h-5 group-focus-within:text-sky-500 transition-colors" />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-sky-100 text-slate-800 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition-all placeholder-slate-400"
              />
            </div>
          )}

          <div className="relative group">
            <Mail className="absolute left-3 top-3.5 text-slate-400 w-5 h-5 group-focus-within:text-sky-500 transition-colors" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-sky-100 text-slate-800 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition-all placeholder-slate-400"
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-3 top-3.5 text-slate-400 w-5 h-5 group-focus-within:text-sky-500 transition-colors" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-sky-100 text-slate-800 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition-all placeholder-slate-400"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center bg-red-50 border border-red-100 p-2 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-3 rounded-xl shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {isLogin ? 'Sign In' : 'Create Account'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-slate-500 hover:text-sky-600 text-sm font-medium transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};