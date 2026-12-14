const body = [
  "No accounts and no tracking. You don't sign up for anything.",
  "When you tap Send on WhatsApp, your order (name, phone, address, notes and what you ordered) is saved in our private order book, so we can prepare it, deliver it and update you on it. Only we can see it.",
  "We use those details only for your order. Want them removed? WhatsApp us and we'll delete them.",
  "Questions? WhatsApp us.",
];

export function PrivacyContent() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold text-maroon-dark">Privacy</h1>
      {body.map((p) => <p key={p} className="mt-3 text-lg">{p}</p>)}
    </main>
  );
}
