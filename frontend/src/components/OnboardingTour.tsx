"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Step {
  title: string;
  description: string;
  targetSelector: string; // CSS selector or data-attribute to highlight
}

const STEPS: Step[] = [
  { title: "Welcome to Nyumbani Homes!", description: "Let's take a quick tour of your dashboard. You can skip this anytime.", targetSelector: "" },
  { title: "Organisation", description: "Set up your business details and tax rate here first.", targetSelector: '[data-tour="organisation"]' },
  { title: "Property", description: "Add your buildings here — each one can have multiple house numbers.", targetSelector: '[data-tour="property"]' },
  { title: "Units", description: "Add individual house numbers, rent, and any extra charges like parking or internet.", targetSelector: '[data-tour="units"]' },
  { title: "Tenants", description: "Admit a new tenant and assign them to a vacant unit — all in one step.", targetSelector: '[data-tour="tenants"]' },
  { title: "Water Readings", description: "Record monthly water meter readings per unit — the previous reading auto-carries forward each time.", targetSelector: '[data-tour="water-readings"]' },
  { title: "Lease", description: "Relocate an existing tenant to a different unit, give move-out notice, or end a tenancy and settle their deposit.", targetSelector: '[data-tour="lease"]' },
  { title: "Invoices", description: "Generate invoices for one tenant, or for an entire property at once.", targetSelector: '[data-tour="invoices"]' },
  { title: "Payments", description: "Record payments as they come in — partial payments are tracked automatically.", targetSelector: '[data-tour="payments"]' },
  { title: "Reports", description: "Generate a performance snapshot for any property or tenant over a date range.", targetSelector: '[data-tour="reports"]' },
  { title: "Expenses", description: "Log repairs, maintenance, and other costs per property — these feed into your statements.", targetSelector: '[data-tour="expenses"]' },
  { title: "Statements", description: "Download financial statements — Income, Rent Collection, Occupancy, and more — as PDF, Excel, or CSV.", targetSelector: '[data-tour="statements"]' },
  { title: "Location", description: "Add location labels used when creating properties.", targetSelector: '[data-tour="location"]' },
  { title: "Support", description: "Need help? Submit a ticket here anytime.", targetSelector: '[data-tour="support"]' },
];

export default function OnboardingTour({ onComplete }: { onComplete: () => void }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  useEffect(() => {
    if (!step.targetSelector) {
      setHighlightRect(null);
      return;
    }
    const el = document.querySelector(step.targetSelector);
    if (el) {
      setHighlightRect(el.getBoundingClientRect());
      el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [stepIndex, step.targetSelector]);

  async function finish() {
    try {
      await apiFetch("/users/me/complete-onboarding", { method: "PATCH" });
    } catch {
      // fail silently - not critical if this doesn't save
    }
    onComplete();
  }

  function next() {
    if (isLast) {
      finish();
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  function back() {
    setStepIndex((i) => Math.max(0, i - 1));
  }

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/50" onClick={finish} />

      {/* Highlight cutout */}
      {highlightRect && (
        <div
          className="absolute border-2 border-blue-500 rounded-lg pointer-events-none transition-all duration-300"
          style={{
            top: highlightRect.top - 6,
            left: highlightRect.left - 6,
            width: highlightRect.width + 12,
            height: highlightRect.height + 12,
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)",
          }}
        />
      )}

      {/* Tooltip card */}
      <div
        className="absolute bg-white rounded-2xl shadow-2xl p-6 w-80 max-w-[calc(100vw-2rem)] z-10"
        style={
          highlightRect
            ? { top: Math.min(highlightRect.top, window.innerHeight - 220), left: Math.max(16, Math.min(highlightRect.right + 16, window.innerWidth - 340)) }
            : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-medium text-blue-600">Step {stepIndex + 1} of {STEPS.length}</span>
          <button onClick={finish} className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
        <h3 className="font-bold text-gray-900 mb-1.5">{step.title}</h3>
        <p className="text-sm text-gray-500 mb-5">{step.description}</p>
        <div className="flex items-center justify-between">
          <button onClick={finish} className="text-xs text-gray-400 hover:text-gray-600 font-medium">
            Skip tour
          </button>
          <div className="flex gap-2">
            {stepIndex > 0 && (
              <button onClick={back} className="text-sm text-gray-600 hover:text-gray-800 font-medium px-3 py-1.5">
                Back
              </button>
            )}
            <button onClick={next} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-1.5">
              {isLast ? "Finish" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}