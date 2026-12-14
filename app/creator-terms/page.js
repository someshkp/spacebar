import Navbar from "../components/Navbar";

export const metadata = { title: "Creator terms — Spacebar" };

// DRAFT: written from how the product works today. Have this reviewed legally before launch.
const TERMS = [
  ["Your profile", "Keep your details accurate and only upload work you made or have permission to show. Spacebar reviews profiles and may ask for changes or remove them from search."],
  ["What is public", "Your name, username, photo, city, portfolio, niches, languages and social accounts are public once your profile is approved. You choose whether to show your rates and equipment. Your email, phone number and PIN code stay private, and your sizes are shared only with brands you collaborate with."],
  ["Invitations", "Accepting an invitation opens a workspace with the brand. You are not committed to any work until you and the brand both agree a proposal."],
  ["Agreements", "The proposal you both accept sets the price, deliverables, deadlines, revisions and usage rights. Deliver what you agreed, on time."],
  ["Payment", "Spacebar does not process payments at the moment. Agree with the brand how and when you will be paid, and record it in the terms of your proposal."],
  ["Disputes", "If something goes wrong, raise a dispute in the workspace. Spacebar will read the workspace, including its messages, to help resolve it."],
];
export default function CreatorTerms() {
  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 pb-20 pt-32 sm:px-6">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">Creator terms</h1>
        <div className="space-y-7">{TERMS.map(([title, text]) => <section key={title}><h2 className="mb-2 text-lg font-semibold">{title}</h2><p className="leading-7 text-white/75">{text}</p></section>)}</div>
      </main>
    </div>
  );
}
