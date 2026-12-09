const body = [
  "This website doesn't store any of your details. No accounts, no database.",
  "The name, phone, address and notes you type are only used to prepare your WhatsApp order message. They only reach us when you press send in WhatsApp yourself.",
  "Once your order reaches us on WhatsApp, we note it in our private order book (name, phone, address and what you ordered) so we can prepare it, deliver it and update you on it. Only we can see it.",
  "We use those details only to prepare and deliver your order. Want your details removed? WhatsApp us and we'll delete them.",
  "Questions? WhatsApp us.",
];

export function PrivacyContent() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold text-leaf-dark">Privacy</h1>
      {body.map((p) => <p key={p} className="mt-3 text-lg">{p}</p>)}
    </main>
  );
}
