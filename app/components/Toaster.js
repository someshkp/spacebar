"use client";
import { Toaster as Sonner } from "sonner";

// Sits below the fixed navbar (about 5rem tall) so toasts never cover its buttons.
export default function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      offset={{ top: 96 }}
      mobileOffset={{ top: 88 }}
      closeButton
      richColors
      duration={5000}
      visibleToasts={4}
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !border !shadow-2xl !shadow-black/50 !font-sans !text-sm !leading-6 [overflow-wrap:anywhere]",
          title: "!font-medium",
          closeButton: "!bg-[#16181d] !border-white/15 !text-white/70 hover:!text-white",
        },
      }}
    />
  );
}
