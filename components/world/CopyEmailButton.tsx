"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } catch {
        setCopied(false);
      } finally {
        document.body.removeChild(input);
      }
    }
  }

  return (
    <button
      type="button"
      className="chart-btn copy-email-btn"
      onClick={handleCopy}
      aria-live="polite"
    >
      {copied ? (
        <>
          <Check size={14} aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy size={14} aria-hidden="true" />
          Copy email
        </>
      )}
    </button>
  );
}
