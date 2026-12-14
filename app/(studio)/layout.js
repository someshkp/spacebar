import Shell from "../components/studio/Shell";

export const metadata = { title: "Studio — Spacebar", robots: { index: false } };

export default function StudioLayout({ children }) {
  return <Shell>{children}</Shell>;
}
