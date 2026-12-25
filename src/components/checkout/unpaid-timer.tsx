"use client";

import { useEffect, useState } from "react";

export function UnpaidTimer({ expiresAt }: { expiresAt: string }) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    function tick() {
      const remaining = new Date(expiresAt).getTime() - Date.now();
      if (remaining <= 0) {
        setLabel("Payment window ended. Refresh to see the latest status.");
        return;
      }
      const minutes = Math.floor(remaining / 60_000);
      const seconds = Math.floor((remaining % 60_000) / 1000);
      setLabel(`Pay within ${minutes}m ${seconds.toString().padStart(2, "0")}s`);
    }
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

  if (!label) return null;
  return (
    <p className="mt-2 font-label text-label-sm text-on-surface-variant">{label}</p>
  );
}
