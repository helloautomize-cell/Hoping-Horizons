"use client";

import { useEffect, useState } from "react";
import { consent, useConsent } from "@/lib/consent";

// Small card, bottom-left above the action bar. Accept / Decline / Settings.
// Reopened by the footer's Cookie settings link via consent.openSettings().
export function CookieBanner() {
  const c = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [forced, setForced] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(
    () =>
      consent.onOpenSettings(() => {
        setForced(true);
        setSettingsOpen(true);
        setAnalytics(consent.get()?.analytics ?? false);
      }),
    [],
  );

  const visible = c === null || forced;
  if (!visible) return null;

  const done = () => {
    setForced(false);
    setSettingsOpen(false);
  };

  return (
    <div
      className="cookie"
      role="dialog"
      aria-label="Cookie settings"
      aria-modal="false"
    >
      <p>
        <b>Cookies.</b> We use only essential cookies, plus optional analytics
        if you allow them. No health details are ever stored.
      </p>
      {settingsOpen ? (
        <div className="cookie-set">
          <label>
            <input
              type="checkbox"
              checked
              readOnly
              disabled
              aria-describedby="ck-ess"
            />
            Essential (always on)
          </label>
          <p className="hint" id="ck-ess">
            Needed for the site to work. Cannot be turned off.
          </p>
          <label>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              aria-describedby="ck-an"
            />
            Analytics
          </label>
          <p className="hint" id="ck-an">
            Anonymous usage statistics. Off by default.
          </p>
          <div className="cookie-btns">
            <button
              type="button"
              className="btn b-amber b-sm"
              onClick={() => {
                consent.save(analytics);
                done();
              }}
            >
              Save choices
            </button>
          </div>
        </div>
      ) : (
        <div className="cookie-btns">
          <button
            type="button"
            className="btn b-amber b-sm"
            onClick={() => {
              consent.acceptAll();
              done();
            }}
          >
            Accept
          </button>
          <button
            type="button"
            className="btn b-line b-sm"
            onClick={() => {
              consent.declineAll();
              done();
            }}
          >
            Decline
          </button>
          <button
            type="button"
            className="txt"
            onClick={() => setSettingsOpen(true)}
          >
            Settings
          </button>
        </div>
      )}
    </div>
  );
}
