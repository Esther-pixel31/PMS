"use client";

import { useEffect, useState } from "react";
import { User, Phone, Shield, ShieldCheck, Database, Trash2, X, Check } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";
import { useRouter } from "next/navigation";
import { clearToken, setUserName } from "@/lib/auth";

type Tab = "profile" | "security" | "privacy";

interface Me {
  full_name: string;
  email: string;
  phone: string | null;
  phone_verified: boolean;
  totp_enabled: boolean;
}

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast, showToast, clearToast } = useToast();

  function loadMe() {
    setLoading(true);
    apiFetch<Me>("/auth/me").then(setMe).finally(() => setLoading(false));
  }

  useEffect(() => { loadMe(); }, []);

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]} left={<PageGreeting />} />

      <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-2 max-w-2xl">
        <div className="flex gap-2 mb-6">
          {[
            { id: "profile", label: "Profile", icon: User },
            { id: "security", label: "Security", icon: Shield },
            { id: "privacy", label: "Data & Privacy", icon: Database },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id as Tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && me && tab === "profile" && (
          <ProfileTab me={me} onUpdated={() => { loadMe(); showToast("Profile updated"); }} showToast={showToast} />
        )}
        {!loading && me && tab === "security" && (
          <SecurityTab me={me} onUpdated={loadMe} showToast={showToast} />
        )}
        {!loading && tab === "privacy" && <PrivacyTab showToast={showToast} />}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
    </div>
  );
}

// ---- Profile Tab ----
function ProfileTab({ me, onUpdated, showToast }: { me: Me; onUpdated: () => void; showToast: (m: string, t?: "success" | "error") => void }) {
  const [fullName, setFullName] = useState(me.full_name);
  const [phone, setPhone] = useState(me.phone || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPhoneVerify, setShowPhoneVerify] = useState(false);

    async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/settings/profile", {
        method: "PUT",
        body: JSON.stringify({ full_name: fullName, phone: phone || null }),
      });
      setUserName(fullName);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <h2 className="font-bold text-gray-900 mb-1">Profile</h2>
      <p className="text-sm text-gray-500 mb-5">Your personal account details</p>

      {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
          <input
            type="email"
            disabled
            value={me.email}
            className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-500 cursor-not-allowed"
          />
          <p className="text-xs text-gray-400 mt-1">Contact support to change your email.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 0712345678"
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            {me.phone_verified ? (
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium px-2.5 py-2 bg-green-50 rounded-lg whitespace-nowrap">
                <Check size={13} /> Verified
              </span>
            ) : (
              me.phone && (
                <button
                  type="button"
                  onClick={() => setShowPhoneVerify(true)}
                  className="text-xs text-blue-600 hover:underline font-medium whitespace-nowrap"
                >
                  Verify
                </button>
              )
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5"
        >
          {submitting ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {showPhoneVerify && (
        <VerifyPhoneModal
          phone={phone}
          onClose={() => setShowPhoneVerify(false)}
          onDone={() => { setShowPhoneVerify(false); onUpdated(); showToast("Phone number verified"); }}
        />
      )}
    </div>
  );
}

function VerifyPhoneModal({ phone, onClose, onDone }: { phone: string; onClose: () => void; onDone: () => void }) {
  const [step, setStep] = useState<"send" | "verify">("send");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/settings/phone/send-otp", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
      setStep("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send code");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/settings/phone/verify-otp", {
        method: "POST",
        body: JSON.stringify({ otp_code: code }),
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect code");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-gray-900">Verify Phone Number</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

        {step === "send" ? (
          <>
            <p className="text-sm text-gray-500 mb-5">We&apos;ll send a verification code via SMS to <b>{phone}</b>.</p>
            <button
              onClick={handleSend}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg py-2.5"
            >
              {loading ? "Sending..." : "Send Code"}
            </button>
          </>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="text-sm text-gray-500">Enter the 6-digit code sent to {phone}.</p>
            <input
              type="text"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-center tracking-widest outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg py-2.5"
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ---- Security Tab ----
function SecurityTab({ me, onUpdated, showToast }: { me: Me; onUpdated: () => void; showToast: (m: string, t?: "success" | "error") => void }) {
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);

  async function handleDisable() {
    try {
      await apiFetch("/auth/2fa/disable", { method: "POST" });
      onUpdated();
      showToast("Two-factor authentication disabled");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to disable 2FA", "error");
    } finally {
      setShowDisableConfirm(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        {me.totp_enabled ? <ShieldCheck size={20} className="text-green-600" /> : <Shield size={20} className="text-blue-600" />}
        <div>
          <h2 className="font-bold text-gray-900">Two-Factor Authentication</h2>
          <p className="text-sm text-gray-500">Extra security using an authenticator app</p>
        </div>
      </div>

      {me.totp_enabled ? (
        <div className="bg-green-50 rounded-xl p-5">
          <p className="text-sm text-green-700 font-medium mb-1">2FA is enabled</p>
          <p className="text-sm text-green-600 mb-4">Your account requires an authenticator code every login.</p>
          <button onClick={() => setShowDisableConfirm(true)} className="text-sm text-red-600 hover:text-red-700 font-medium">
            Disable 2FA
          </button>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl p-5">
          <p className="text-sm text-gray-700 font-medium mb-1">2FA is not enabled</p>
          <p className="text-sm text-gray-500 mb-4">Add an extra layer of security with Google Authenticator or Authy.</p>
          <button onClick={() => setShowSetupModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-5 py-2.5">
            Enable 2FA
          </button>
        </div>
      )}

      {showSetupModal && (
        <Setup2FAModal onClose={() => setShowSetupModal(false)} onDone={() => { setShowSetupModal(false); onUpdated(); showToast("Two-factor authentication enabled"); }} />
      )}
      {showDisableConfirm && (
        <ConfirmModal
          title="Disable 2FA"
          message="Are you sure? This removes the extra security layer from your account."
          confirmLabel="Disable"
          onConfirm={handleDisable}
          onCancel={() => setShowDisableConfirm(false)}
        />
      )}
    </div>
  );
}

function Setup2FAModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ qr_code_base64: string; secret: string }>("/auth/2fa/setup", { method: "POST" })
      .then((res) => { setQrCode(res.qr_code_base64); setSecret(res.secret); })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to start 2FA setup"))
      .finally(() => setLoading(false));
  }, []);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/auth/2fa/confirm", { method: "POST", body: JSON.stringify({ code }) });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect code — please try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-gray-900">Set Up Two-Factor Authentication</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>
        {loading && <p className="text-sm text-gray-400">Loading...</p>}
        {!loading && qrCode && (
          <>
            <p className="text-sm text-gray-500 mb-4">Scan this QR code with Google Authenticator, Authy, or any TOTP app.</p>
            <div className="flex justify-center mb-4">
              <img src={`data:image/png;base64,${qrCode}`} alt="2FA QR Code" className="w-48 h-48" />
            </div>
            <p className="text-xs text-gray-400 text-center mb-5">
              Can&apos;t scan? Enter manually: <span className="font-mono font-medium text-gray-600">{secret}</span>
            </p>
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}
            <form onSubmit={handleConfirm} className="space-y-4">
              <input
                type="text"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-center tracking-widest outline-none focus:border-blue-500"
              />
              <div className="flex gap-3">
                <button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5">
                  {submitting ? "Verifying..." : "Confirm & Enable"}
                </button>
                <button type="button" onClick={onClose} className="text-gray-500 text-sm font-medium px-5 py-2.5">Cancel</button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Data & Privacy Tab ----
function PrivacyTab({ showToast }: { showToast: (m: string, t?: "success" | "error") => void }) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDeleteAccount() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await apiFetch("/settings/account", { method: "DELETE" });
      clearToken();
      router.push("/login");
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete account");
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-bold text-gray-900 mb-1">Your Data</h2>
        <p className="text-sm text-gray-500 mb-4">
          Your data — properties, tenants, invoices, and payments — is stored securely and only
          accessible to your organisation. It is never shared with other landlords using this platform.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-red-100 p-6">
        <h2 className="font-bold text-red-600 mb-1">Delete Account</h2>
        <p className="text-sm text-gray-500 mb-4">
          Permanently delete your account. This can&apos;t be undone. Your organisation must have no
          active properties before this can be done.
        </p>
        {deleteError && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{deleteError}</div>}
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-medium"
        >
          <Trash2 size={15} /> Delete My Account
        </button>
      </div>

      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete Account"
          message="Are you absolutely sure? This permanently deletes your account and cannot be undone."
          confirmLabel={deleting ? "Deleting..." : "Delete Account"}
          onConfirm={handleDeleteAccount}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}