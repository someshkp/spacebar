import { reportError } from "./app/lib/report-error";

// Runs before the page becomes interactive, so early errors are caught too.
window.addEventListener("error", (event) => event.error && reportError(event.error));
window.addEventListener("unhandledrejection", (event) => reportError(event.reason));
