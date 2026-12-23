"use client";
import { toast as sonner } from "sonner";

// One place to raise toasts; <Toaster /> in the root layout renders them.
// A repeated text message replaces the one on screen instead of stacking a copy.
function show(kind, message, options = {}) {
  if (!message) return;
  const id = typeof message === "string" ? `${kind}:${message}` : undefined;
  return sonner[kind](message, { id, ...options });
}

export const toast = {
  error: (message, options) => show("error", message, options),
  success: (message, options) => show("success", message, options),
  info: (message, options) => show("info", message, options),
};
