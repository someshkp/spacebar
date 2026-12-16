"use client";
import { useEffect } from "react";
import { Button, ButtonLink } from "./components/studio/ui";
import { reportError } from "./lib/report-error";

export default function ErrorPage({ error, unstable_retry }) {
  useEffect(() => reportError(error), [error]);
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-black px-6 py-24 text-center text-white">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">This page ran into a problem</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-white/65">The Spacebar team has been told about it. Try again, or go back to the home page.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={() => unstable_retry()}>Try again</Button>
        <ButtonLink variant="secondary" href="/">Home page</ButtonLink>
      </div>
    </main>
  );
}
