import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LoginPage() {
  const { user, loading, signIn, isDemoAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const [email, setEmail] = useState(isDemoAuth ? 'ogseshabela@gmail.com' : '');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);

    if (error) {
      setErrorMessage(error);
      toast.error(error);
      return;
    }
    toast.success('Signed in to OSSP Studio Admin.');
    navigate(from, { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md border border-[#E5E5E5] bg-white p-8 sm:p-10 space-y-8">
        <div className="space-y-4">
          <Link to="/" className="inline-block">
            <img
              src="/assets/brand/logo-black.png"
              alt="Ofentse Seshabela Studio | Projects"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <div className="space-y-1">
            <h1 className="font-serif text-3xl text-[#111111]">Gallery Owner Portal</h1>
            <p className="text-sm text-[#525252]">
              Sign in with your Supabase studio owner account to manage artworks, submissions,
              exhibitions, broadcasts, and sales.
            </p>
          </div>
        </div>

        {isDemoAuth && (
          <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 text-xs text-[#525252] leading-relaxed">
            <strong className="text-[#111111]">Staging Mode:</strong> Supabase credentials are not
            yet set in <code className="text-[#111111]">.env</code>. Enter any studio email and a
            4+ character password to preview the full Admin Dashboard.
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="border border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B] leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="login-email">Studio Email</Label>
            <Input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ogseshabela@gmail.com"
            />
          </div>

          <div>
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full" size="lg">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Sign In to Admin Portal
              </>
            )}
          </Button>
        </form>

        <div className="border-t border-[#E5E5E5] pt-4 text-center">
          <Link to="/" className="text-xs text-[#525252] hover:text-[#111111] underline">
            Return to Public Gallery
          </Link>
        </div>
      </div>
    </div>
  );
}
