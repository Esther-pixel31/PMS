"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { getSessionExpiry, isLoggedIn } from "@/lib/auth";
import { logout, refreshToken } from "@/lib/api";

const IDLE_THRESHOLD_MS = 5 * 60 * 1000;      // no activity for 5 min = idle
const WARNING_BEFORE_EXPIRY_MS = 2 * 60 * 1000; // show prompt 2 min before token dies
const COUNTDOWN_SECONDS = 60;                   // how long the prompt waits before real logout

const ACTIVITY_EVENTS = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];

export default function SessionManager() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const lastActivity = useRef(Date.now());
  const checkInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const markActivity = useCallback(() => {
    lastActivity.current = Date.now();
  }, []);

  const doLogout = useCallback(async () => {
    await logout();
    window.location.href = "/login";
  }, []);

  const handleContinue = useCallback(async () => {
    if (countdownInterval.current) clearInterval(countdownInterval.current);
    const ok = await refreshToken();
    if (!ok) {
      doLogout();
      return;
    }
    setShowPrompt(false);
    setCountdown(COUNTDOWN_SECONDS);
    markActivity();
  }, [doLogout, markActivity]);

  useEffect(() => {
    if (!isLoggedIn()) return;

    ACTIVITY_EVENTS.forEach((ev) => window.addEventListener(ev, markActivity));

    checkInterval.current = setInterval(async () => {
      const expiry = getSessionExpiry();
      if (!expiry) return;

      const msUntilExpiry = expiry - Date.now();
      const idleFor = Date.now() - lastActivity.current;

      if (msUntilExpiry <= 0) {
        doLogout();
        return;
      }

      if (msUntilExpiry <= WARNING_BEFORE_EXPIRY_MS) {
        if (idleFor < IDLE_THRESHOLD_MS) {
          // Still active - refresh silently, no interruption
          await refreshToken();
        } else if (!showPrompt) {
          // Gone idle right when the token's about to die - ask
          setShowPrompt(true);
          setCountdown(COUNTDOWN_SECONDS);
        }
      }
    }, 15000); // check every 15s

    return () => {
      ACTIVITY_EVENTS.forEach((ev) => window.removeEventListener(ev, markActivity));
      if (checkInterval.current) clearInterval(checkInterval.current);
      if (countdownInterval.current) clearInterval(countdownInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!showPrompt) return;
    countdownInterval.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          doLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (countdownInterval.current) clearInterval(countdownInterval.current);
    };
  }, [showPrompt, doLogout]);

  if (!showPrompt) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
        <h3 className="font-bold text-gray-900 mb-2">Are you still there?</h3>
        <p className="text-sm text-gray-500 mb-5">
          You&apos;ll be logged out in <span className="font-semibold text-gray-700">{countdown}s</span> due to inactivity.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleContinue}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-6 py-2.5"
          >
            Continue Working
          </button>
          <button
            onClick={doLogout}
            className="text-gray-500 hover:text-gray-700 text-sm font-medium px-5 py-2.5"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}