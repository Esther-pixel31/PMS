"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, User, Building2, Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { setSessionExpiry, setUserName } from "@/lib/auth";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export default function SignupPage() {
  const router = useRouter();
  const [organizationName, setOrganizationName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await apiFetch<{ expires_at: number }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          organization_name: organizationName,
          full_name: fullName,
          email,
          password,
          accepted_terms: acceptedTerms,
        }),
      });
      setSessionExpiry(res.expires_at);
      setUserName(fullName);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleToken(idToken: string) {
    if (!organizationName.trim()) {
      setError("Please enter your organisation name before signing up with Google.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the Terms and Privacy Policy before signing up with Google.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // Google sign-in always confirms with a code (emailed, or from an authenticator app),
      // entered on the login page.
      const res = await apiFetch<{ otp_required?: boolean; totp_required?: boolean; email?: string }>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ id_token: idToken, organization_name: organizationName, accepted_terms: acceptedTerms }),
      });
      const method = res.totp_required ? "totp" : "otp";
      router.push(`/login?verify=${encodeURIComponent(res.email || "")}&method=${method}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-20 h-16 mb-2">
            <Image src="/logo-white.png" alt="Nyumbani Homes" fill sizes="80px" className="object-contain" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">Start managing your properties in minutes</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Organisation Name</label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
              <Building2 size={16} className="text-gray-400" />
              <input
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g. Nyumbani Homes"
                className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Your Full Name</label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
              <User size={16} className="text-gray-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Jane Doe"
                className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>
          </div>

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
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full outline-none text-sm text-gray-800 placeholder:text-gray-400"
              />
              <p className="text-xs text-gray-400 mt-1">
                At least 8 characters, one uppercase letter, and one number.
              </p>
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="text-gray-400">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-blue-600 font-medium hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/terms#privacy" target="_blank" className="text-blue-600 font-medium hover:underline">
                Privacy Policy
              </Link>
              , including how my data is stored and secured.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg py-2.5 transition-colors"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            or
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="flex justify-center">
            <GoogleSignInButton onToken={handleGoogleToken} />
          </div>

          <p className="text-center text-sm text-gray-500 pt-1">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 font-medium hover:underline">
              Log In
            </Link>
          </p>
        </form>

        <p className="text-center text-xs text-gray-400 mt-6">© 2026 Nyumbani Homes. All rights reserved.</p>
      </div>
    </div>
  );
}