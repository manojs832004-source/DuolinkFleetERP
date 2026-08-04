import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Truck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@cmp101.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      if (response.data.token) {
        login(response.data.token, response.data.user);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-violet-900 to-purple-950" />

      <div className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, rgba(139, 92, 246, 0.4) 0%, transparent 50%),
                            radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.3) 0%, transparent 45%),
                            radial-gradient(circle at 60% 80%, rgba(168, 85, 247, 0.35) 0%, transparent 50%)`
        }}
      />

      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-violet-500/10 blur-2xl" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-500/10 blur-2xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-purple-500/8 blur-2xl" />

      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      />

      <Card className="relative z-10 w-full max-w-md border-white/10 bg-white/[0.08] shadow-2xl shadow-black/20 ring-1 ring-white/10 backdrop-blur-md animate-[fadeInUp_0.6s_ease-out] hover:translate-y-0 hover:shadow-2xl">
        <CardHeader className="space-y-3 pb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30">
            <Truck className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-white">Duolink Fleet ERP</CardTitle>
          <CardDescription className="text-violet-200/70">Sign in to your workspace</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-400/20 text-red-300 p-3 text-sm mb-2 animate-[fadeInUp_0.3s_ease-out]">
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-violet-200/80" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-white/10 bg-white/5 text-white placeholder:text-violet-300/40 focus:border-violet-400/50 focus:ring-violet-500/20 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-violet-200/80" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-white/10 bg-white/5 text-white placeholder:text-violet-300/40 focus:border-violet-400/50 focus:ring-violet-500/20 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)]"
              />
            </div>
            <Button type="submit" className="w-full h-11 text-base bg-gradient-to-r from-violet-500 to-indigo-500 shadow-lg shadow-violet-500/30 hover:from-violet-400 hover:to-indigo-400 hover:shadow-xl hover:shadow-violet-500/40 transition-all duration-300">
              Sign In
            </Button>
          </form>
          <p className="text-center text-xs text-violet-300/40 pt-2">
            Secured by Duolink Enterprise Platform
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
