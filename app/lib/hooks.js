"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { api, readStream, sessionUser, subscribeToSession } from "./api";

// undefined while rendering on the server, null when signed out.
export const useUser = () => useSyncExternalStore(subscribeToSession, sessionUser, () => undefined);

export function useApi(path, { anonymous = false } = {}) {
  const [state, setState] = useState({});
  const latest = useRef(0);
  const reload = useCallback(async () => {
    if (!path) return;
    const call = ++latest.current;
    try {
      const data = await api(path, { anonymous });
      if (call === latest.current) setState({ path, data });
    } catch (error) {
      if (call === latest.current) setState((old) => ({ path, data: old.path === path ? old.data : undefined, error: error.message }));
    }
  }, [path, anonymous]);
  useEffect(() => {
    reload();
    return () => { latest.current += 1; };
  }, [reload]);
  const setData = useCallback((data) => setState({ path, data }), [path]);
  const current = state.path === path ? state : {};
  return { data: current.data, error: current.error, loading: Boolean(path) && !current.data && !current.error, reload, setData };
}

let optionsRequest;
export function useOptions() {
  const [options, setOptions] = useState(null);
  useEffect(() => {
    let active = true;
    optionsRequest ||= api("/options", { anonymous: true }).catch((error) => { optionsRequest = null; throw error; });
    optionsRequest.then((data) => active && setOptions(data)).catch(() => {});
    return () => { active = false; };
  }, []);
  return options;
}

// Runs one action at a time and keeps its error for display.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = useCallback(async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
      return true;
    } catch (problem) {
      setError(problem.message);
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, run, setError };
}

const LIVE = "spacebar:live";
// Mounted once by the studio shell. Browsers allow six connections per host, so the stream is only
// held while the tab is visible. Anything missed meanwhile is refetched on reconnecting.
export function useLiveConnection(userId) {
  useEffect(() => {
    if (!userId) return;
    let controller;
    let opened = false;
    const emit = (detail) => window.dispatchEvent(new CustomEvent(LIVE, { detail }));
    const connect = async (signal) => {
      let wait = 1000;
      while (!signal.aborted) {
        try {
          await readStream((event) => {
            wait = 1000;
            emit(event);
            if (event.type === "ready") {
              if (opened) emit({ type: "notification" });
              opened = true;
            }
          }, signal);
        } catch { /* Retry below. */ }
        if (signal.aborted) return;
        await new Promise((resolve) => setTimeout(resolve, wait));
        wait = Math.min(wait * 2, 30000);
      }
    };
    const stop = () => { controller?.abort(); controller = null; };
    const sync = () => {
      if (document.visibilityState !== "visible") return stop();
      if (controller) return;
      controller = new AbortController();
      connect(controller.signal);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", sync);
      stop();
    };
  }, [userId]);
}
export function useLive(handler) {
  const saved = useRef(handler);
  useEffect(() => { saved.current = handler; });
  useEffect(() => {
    const listen = (event) => saved.current(event.detail);
    window.addEventListener(LIVE, listen);
    return () => window.removeEventListener(LIVE, listen);
  }, []);
}
