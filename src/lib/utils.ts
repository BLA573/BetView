import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Copy text to clipboard with fallback for environments without navigator.clipboard.
 * Returns true if the copy succeeded.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand fallback
  }

  if (typeof document === "undefined") return false;

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Validate and extract a safe same-origin internal return path from router location state.
 * Rejects external URLs, protocol-relative URLs (//...), and non-path values.
 */
export function getSafeReturnPath(state: unknown, fallback: string): string {
  if (!state || typeof state !== "object") return fallback;
  const from = (state as { from?: { pathname?: unknown; search?: unknown; hash?: unknown } }).from;
  if (!from || typeof from.pathname !== "string") return fallback;

  const pathname = from.pathname;
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return fallback;

  const search = typeof from.search === "string" ? from.search : "";
  const hash = typeof from.hash === "string" ? from.hash : "";
  const combined = `${pathname}${search}${hash}`;

  if (combined.startsWith("/auth")) return fallback;
  return combined;
}
