"use client";

import { useEffect, useState } from "react";
import { Shield, ShieldCheck, X } from "lucide-react";
import TopBar from "@/components/TopBar";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageGreeting from "@/components/PageGreeting";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/lib/useToast";

export default function SettingsPage() {
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  function loadStatus() {
    setLoading(true);
    apiFetch<{ totp_enabled: boolean }>("/auth/me")
      .then((me) => setTotpEnabled(me.totp_enabled))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadStatus(); }, []);

  async function handleDisable() {
    try {
      await apiFetch("/auth/2fa/disable", { method: "POST" });
      setTotpEnabled(false);
      showToast("Two-factor authentication disabled");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to disable 2FA", "error");
    } finally {
      setShowDisableConfirm(false);
    }
  }

  return (
    <div>
      <TopBar />
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]} left={<PageGreeting />} />

      <main className="px-8 pb-8 pt-2 max-w-2xl">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              {totpEnabled ? <ShieldCheck size={20} className="text-green-600" /> : <Shield size={20} className="text-blue-600" />}
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Security</h2>
              <p className="text-sm text-gray-500">Two-factor authentication (2FA)</p>
            </div>
          </div>

          {loading ? (
            <p className="text-gray-400 text-sm">Loading...</p>
          ) : totpEnabled ? (
            <div className="bg-green-50 rounded-xl p-5">
              <p className="text-sm text-green-700 font-medium mb-1">2FA is enabled</p>
              <p className="text-sm text-green-600 mb-4">
                Your account requires an authenticator app code every time you log in with your password.
              </p>
              <button
                onClick={() => setShowDisableConfirm(true)}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Disable 2FA
              </button>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-5">
              <p className="text-sm text-gray-700 font-medium mb-1">2FA is not enabled</p>
              <p className="text-sm text-gray-500 mb-4">
                Add an extra layer of security using an authenticator app like Google Authenticator or Authy.
              </p>
              <button
                onClick={() => setShowSetupModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-5 py-2.5"
              >
                Enable 2FA
              </button>
            </div>
          )}
        </div>
      </main>

      {showSetupModal && (
        <Setup2FAModal
          onClose={() => setShowSetupModal(false)}
          onDone={() => { setShowSetupModal(false); loadStatus(); showToast("Two-factor authentication enabled"); }}
        />
      )}

      {showDisableConfirm && (
        <ConfirmModal
          title="Disable 2FA"
          message="Are you sure? This will remove the extra security layer from your account."
          confirmLabel="Disable"
          onConfirm={handleDisable}
          onCancel={() => setShowDisableConfirm(false)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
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
      .then((res) => {
        setQrCode(res.qr_code_base64);
        setSecret(res.secret);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to start 2FA setup"))
      .finally(() => setLoading(false));
  }, []);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/auth/2fa/confirm", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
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
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Set Up Two-Factor Authentication</h3>
          <button onClick={onClose}><X size={18} className="text-gray-400" /></button>
        </div>

        {loading && <p className="text-sm text-gray-400">Loading...</p>}

        {!loading && qrCode && (
          <>
            <p className="text-sm text-gray-500 mb-4">
              Scan this QR code with Google Authenticator, Authy, or any TOTP app.
            </p>
            <div className="flex justify-center mb-4">
              <img src={`data:image/png;base64,${qrCode}`} alt="2FA QR Code" className="w-48 h-48" />
            </div>
            <p className="text-xs text-gray-400 text-center mb-5">
              Can&apos;t scan? Enter this code manually: <span className="font-mono font-medium text-gray-600">{secret}</span>
            </p>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">{error}</div>}

            <form onSubmit={handleConfirm} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Enter the 6-digit code from your app</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-center tracking-widest outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg px-5 py-2.5"
                >
                  {submitting ? "Verifying..." : "Confirm & Enable"}
                </button>
                <button type="button" onClick={onClose} className="text-gray-500 text-sm font-medium px-5 py-2.5">
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}