'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/store';
import { Shield, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';

const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const otpSchema = z.object({
  security_code: z.string().length(6, 'OTP must be 6 digits'),
});

export default function LoginPage() {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { setAuth } = useAuth();

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      security_code: '',
    },
  });

  // Ref for direct DOM manipulation
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Clear OTP field when switching to OTP step
  useEffect(() => {
    if (step === 'otp') {
      // 1. Reset form state
      otpForm.setValue('security_code', '');

      // 2. Direct DOM manipulation to clear value
      if (otpInputRef.current) {
        otpInputRef.current.value = '';
        // Hack: Set readOnly initially to prevent autofill, remove after small delay
        otpInputRef.current.setAttribute('readonly', 'true');
        setTimeout(() => {
          if (otpInputRef.current) {
            otpInputRef.current.removeAttribute('readonly');
            // Double check: if value looks like email, kill it
            if (otpInputRef.current.value.includes('@')) {
              otpInputRef.current.value = '';
              otpForm.setValue('security_code', '');
            }
          }
        }, 100);
      }
    }
  }, [step, otpForm]);

  const onEmailSubmit = async (data: z.infer<typeof emailSchema>) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Failed to send OTP');
      }

      setEmail(data.email);

      // Reset OTP form
      otpForm.reset({ security_code: '' });

      setStep('otp');

      // Dev helper
      if (result.otp) {
        console.log('DEV OTP:', result.otp);
        alert(`DEV MODE: Your OTP is ${result.otp}`);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onOtpSubmit = async (data: z.infer<typeof otpSchema>) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: data.security_code }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Invalid OTP');
      }

      setAuth(result.user, result.accessToken);

      // Redirect based on role
      switch (result.user.role) {
        case 'resident':
          router.push('/resident');
          break;
        case 'guard':
          router.push('/guard');
          break;
        case 'admin':
          router.push('/admin');
          break;
        default:
          router.push('/');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-green-50"></div>

      {/* Decorative circles */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-[#1BAA59]/20 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-[#16A34A]/20 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md animate-fade-in">
        {/* Logo and branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#1BAA59] to-[#16A34A] rounded-2xl shadow-xl mb-4 relative">
            <Shield className="w-10 h-10 text-white" />
            <div className="absolute -top-1 -right-1">
              <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text">Estate Guard</span>
          </h1>
          <p className="text-gray-600 font-medium">Secure Visitor Management</p>
        </div>

        {/* Login card */}
        <Card className="border-0 shadow-2xl backdrop-blur-sm bg-white/90">
          <CardHeader className="space-y-2 pb-6">
            <CardTitle className="text-2xl font-bold text-center">
              {step === 'email' ? 'Welcome Back' : 'Verify Your Identity'}
            </CardTitle>
            <CardDescription className="text-center text-base">
              {step === 'email'
                ? 'Enter your email to receive a secure login code'
                : `We sent a 6-digit code to ${email}`
              }
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg animate-slide-in">
                <p className="font-medium text-sm">{error}</p>
              </div>
            )}

            {step === 'email' ? (
              <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-5" autoComplete="off">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#1BAA59]" />
                    Email Address
                  </label>
                  <Input
                    key="email-input"
                    type="email"
                    placeholder="you@example.com"
                    className="h-12 text-base"
                    {...emailForm.register('email')}
                    error={emailForm.formState.errors.email?.message}
                    disabled={loading}
                    autoComplete="off"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#1BAA59] to-[#16A34A] hover:from-[#16A34A] hover:to-[#1BAA59] shadow-lg shadow-green-500/30 btn-ripple group"
                  loading={loading}
                >
                  {!loading && (
                    <>
                      Send Verification Code
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-5" autoComplete="off">
                {/* Hidden inputs to trap browser autofill */}
                <div style={{ position: 'absolute', opacity: 0, zIndex: -1, height: 0, overflow: 'hidden' }}>
                  <input type="text" name="username_trap" autoComplete="username" tabIndex={-1} />
                  <input type="password" name="password_trap" autoComplete="current-password" tabIndex={-1} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#1BAA59]" />
                    Verification Code
                  </label>
                  <Input
                    key={`otp-input-${step}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="000000"
                    className="text-center text-3xl tracking-[0.5em] h-16 font-mono font-bold"
                    maxLength={6}
                    {...otpForm.register('security_code')}
                    ref={(e) => {
                      otpForm.register('security_code').ref(e);
                      // @ts-ignore
                      otpInputRef.current = e;
                    }}
                    error={otpForm.formState.errors.security_code?.message}
                    disabled={loading}
                    autoFocus
                    autoComplete="off"
                    id="security_code"
                    onFocus={(e) => {
                      e.target.removeAttribute('readonly');
                      if (e.target.value.includes('@')) {
                        e.target.value = '';
                        otpForm.setValue('security_code', '');
                      }
                    }}
                  /><p className="text-xs text-gray-500 text-center mt-2">
                    Code expires in 10 minutes
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#1BAA59] to-[#16A34A] hover:from-[#16A34A] hover:to-[#1BAA59] shadow-lg shadow-green-500/30 btn-ripple"
                  loading={loading}
                >
                  Verify & Sign In
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full h-11 font-medium"
                  onClick={() => {
                    setStep('email');
                    otpForm.reset({ security_code: '' });
                    setError('');
                  }}
                  disabled={loading}
                >
                  ← Back to Email
                </Button>
              </form>
            )}
          </CardContent>

          <CardFooter className="flex-col space-y-3 pt-6 border-t">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Shield className="w-3.5 h-3.5" />
              <span>Secured with end-to-end encryption</span>
            </div>
            <p className="text-xs text-gray-400 text-center">
              © 2025 Estate Guard. All rights reserved.
            </p>
          </CardFooter>
        </Card>

        {/* Quick login hints for dev */}
        <div className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200">
          <p className="text-xs font-semibold text-gray-700 mb-2">Quick Login (Dev Mode):</p>
          <div className="space-y-1 text-xs text-gray-600">
            <p>• Admin: <code className="bg-gray-100 px-2 py-0.5 rounded">admin@lagosestate.com</code></p>
            <p>• Guard: <code className="bg-gray-100 px-2 py-0.5 rounded">emeka.guard@lagosestate.com</code></p>
            <p>• Resident: <code className="bg-gray-100 px-2 py-0.5 rounded">adebayo.williams@example.com</code></p>
            <p className="mt-2 text-[#1BAA59] font-medium">Master OTP: 123456</p>
          </div>
        </div>
      </div>
    </div>
  );
}
