"use client";

import { MOCK_MODE } from "@/lib/api/client";

/** Shown on app screens in mock mode so nobody mistakes demo data for real records. */
export function MockBanner() {
  if (!MOCK_MODE) return null;
  const reset = async () => {
    if (!window.confirm("Reset all demo data in this browser? You'll be signed out.")) return;
    const { resetMockData } = await import("@/lib/api/mock/server");
    resetMockData();
    document.cookie = "pp_mock_session=; path=/; max-age=0";
    window.localStorage.removeItem("pp_mock_user");
    window.location.assign("/login");
  };
  return (
    <div className="mock-banner" role="note">
      <div className="wrap">
        <span>
          <strong>Demo mode.</strong> No backend: data is fictional and stored only in this browser.
        </span>
        <button type="button" onClick={reset}>
          Reset demo data
        </button>
      </div>
    </div>
  );
}
