"use client";

import { useEffect, useState } from "react";
import { FaDownload } from "react-icons/fa";

function detectPlatform() {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua)) return "android";
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    return "ios";
  }
  return "desktop";
}

function trackPwaEvent(payload) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/pwa/events", blob)) return;
    }
    fetch("/api/pwa/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Telemetry must never break UI
  }
}

/**
 * Renders an "Install App" button when the browser fires `beforeinstallprompt`
 * and tracks first-party PWA install funnel & standalone session metrics.
 */
export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const platform = detectPlatform();
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    try {
      if (!sessionStorage.getItem("pwa_session_tracked")) {
        sessionStorage.setItem("pwa_session_tracked", "1");
        trackPwaEvent({
          event: "session_mode",
          platform,
          outcome: isStandalone ? "standalone" : "browser",
        });
      }
    } catch {
      // Ignore storage restrictions
    }

    if (isStandalone) return;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      try {
        if (!sessionStorage.getItem("pwa_prompt_tracked")) {
          sessionStorage.setItem("pwa_prompt_tracked", "1");
          trackPwaEvent({ event: "prompt_available", platform });
        }
      } catch {
        // Ignore storage restrictions
      }
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      try {
        if (!localStorage.getItem("pwa_installed_tracked")) {
          localStorage.setItem("pwa_installed_tracked", "1");
          trackPwaEvent({ event: "installed", platform });
        }
      } catch {
        trackPwaEvent({ event: "installed", platform });
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (!deferredPrompt) return null;

  const handleInstallClick = async () => {
    const platform = detectPlatform();
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    trackPwaEvent({
      event: "install_click",
      platform,
      outcome: outcome === "accepted" ? "accepted" : "dismissed",
    });
    setDeferredPrompt(null);
  };

  return (
    <button
      type="button"
      onClick={handleInstallClick}
      aria-label="Install JEE Challenger as an app"
      className="h-9 px-3 rounded-lg inline-flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 hover:border-blue-500/40 hover:bg-blue-500/5 dark:hover:bg-blue-500/10 transition-all cursor-pointer"
    >
      <FaDownload className="text-sm" />
      <span>Install App</span>
    </button>
  );
}
