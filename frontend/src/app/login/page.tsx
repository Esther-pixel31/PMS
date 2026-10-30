"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { setSessionExpiry, setUserName, setPlatformAdmin } from "@/lib/auth";
import GoogleSignInButton from "@/components/GoogleSignInButton";

type Step = "credentials" | "otp" | "totp";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>("credentials");
  const [code, setCode] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  // Google sign-up on /signup sends new users here to enter their emailed code.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyEmail = params.get("verify");
    if (verifyEmail) {
      setPendingEmail(verifyEmail);
      setStep(params.get("method") === "totp" ? "totp" : "otp");
    }
  }, []);

  async function finishLogin(expiresAt: number) {
    setSessionExpiry(expiresAt);
    const me = await apiFetch<{ full_name: string; is_platform_admin: boolean }>("/auth/me");
    setUserName(me.full_name);
    setPlatformAdmin(me.is_platform_admin);
    router.push(me.is_platform_admin ? "/admin/dashboard" : "/dashboard");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ otp_required?: boolean; totp_required?: boolean; email?: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (res.totp_required) {
        setPendingEmail(res.email || email);
        setStep("totp");
      } else if (res.otp_required) {
        setPendingEmail(res.email || email);
        setStep("otp");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleToken(idToken: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ otp_required?: boolean; totp_required?: boolean; email?: string }>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ id_token: idToken }),
      });
      if (res.totp_required) {
        setPendingEmail(res.email || "");
        setStep("totp");
      } else if (res.otp_required) {
        setPendingEmail(res.email || "");
        setStep("otp");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ expires_at: number }>("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email: pendingEmail, otp_code: code }),
      });
      await finishLogin(res.expires_at);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyTotp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ expires_at: number }>("/auth/verify-totp", {
        method: "POST",
        body: JSON.stringify({ email: pendingEmail, code }),
      });
      await finishLogin(res.expires_at);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setResending(true);
    setResendMessage(null);
    setError(null);
    try {
      await apiFetch("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email: pendingEmail }),
      });
      setResendMessage("A new code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend code");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-20 h-16 mb-2">
            <Image src="/logo-white.png" alt="Nyumbani Homes" fill sizes="80px" className="object-contain" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">Log in to manage your properties</p>
        </div>

        {step === "credentials" && (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">{error}</div>}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                <Mail size={16} className="text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                <Lock size={16} className="text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
                />
                <button type="button" onClick={() => setShowPassword((s) => !s)} className="text-gray-400">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 border-t border-gray-200" />
              <span className="text-xs text-gray-400">OR</span>
              <div className="flex-1 border-t border-gray-200" />
            </div>
            <div className="flex justify-center">
              <GoogleSignInButton onToken={handleGoogleToken} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg py-2.5 transition-colors"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
            <p className="text-center text-sm text-gray-500 pt-1">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-blue-600 font-medium hover:underline">
                Sign Up
              </Link>
            </p>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <p className="text-sm text-gray-600">We sent a 6-digit code to <b>{pendingEmail}</b>.</p>
            <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2.5">
              <p className="text-xs text-amber-700">
                Don&apos;t see it? Please check your <b>Spam</b> or <b>Junk</b> folder — verification emails
                sometimes land there.
              </p>
            </div>
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">{error}</div>}
            <input
              type="text"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter code"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-center tracking-widest outline-none focus:border-blue-500"
            />
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg py-2.5">
              {loading ? "Verifying..." : "Verify & Log In"}
            </button>
            {resendMessage && <p className="text-xs text-green-600 text-center">{resendMessage}</p>}
            <p className="text-center text-xs text-gray-500">
              Didn&apos;t get the code?{" "}
              <button type="button" onClick={handleResendOtp} disabled={resending} className="text-blue-600 font-medium hover:underline disabled:opacity-50">
                {resending ? "Sending..." : "Resend Code"}
              </button>
            </p>
          </form>
        )}

        {step === "totp" && (
          <form onSubmit={handleVerifyTotp} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <p className="text-sm text-gray-600">Enter the 6-digit code from your authenticator app.</p>
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">{error}</div>}
            <input
              type="text"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-center tracking-widest outline-none focus:border-blue-500"
            />
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg py-2.5">
              {loading ? "Verifying..." : "Verify & Log In"}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-gray-400 mt-6">© 2026 Nyumbani Homes. All rights reserved.</p>
      </div>
    </div>
  );
}