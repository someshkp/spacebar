"use client";
import { useState } from "react";

const Eye = ({ open }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {!open && <path d="M3 3l18 18" />}
  </svg>
);

// A password field with an eye button inside its right end that shows or hides what was typed.
// `className` styles the <input>; `wrapperClassName` the box around it (use it for outer margins).
export default function PasswordInput({ className = "", wrapperClassName = "", ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={`relative ${wrapperClassName}`}>
      <input {...props} type={visible ? "text" : "password"} className={`${className} !pr-12`} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        disabled={props.disabled}
        className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-xl text-slate-400 transition hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-blue-400 disabled:cursor-not-allowed"
      >
        <Eye open={visible} />
      </button>
    </div>
  );
}
