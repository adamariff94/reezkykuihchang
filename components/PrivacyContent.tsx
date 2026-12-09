"use client";
import { useLang } from "./LangProvider";

const text = {
  bm: {
    title: "Privasi",
    body: [
      "Kami tidak simpan apa-apa maklumat di laman web ini. Tiada akaun, tiada database.",
      "Nama, no. telefon, alamat dan catatan yang anda isi hanya digunakan untuk menyediakan mesej WhatsApp pesanan anda. Maklumat itu hanya sampai kepada kami bila anda sendiri tekan hantar di WhatsApp.",
      "Kami guna maklumat tersebut untuk menyediakan dan menghantar pesanan anda sahaja.",
      "Laman ini hanya ingat pilihan bahasa anda (BM/EN) dalam browser anda.",
      "Ada soalan? WhatsApp kami.",
    ],
  },
  en: {
    title: "Privacy",
    body: [
      "This website doesn't store any of your details. No accounts, no database.",
      "The name, phone, address and notes you type are only used to prepare your WhatsApp order message. They only reach us when you press send in WhatsApp yourself.",
      "We use those details only to prepare and deliver your order.",
      "The site only remembers your language choice (BM/EN) in your browser.",
      "Questions? WhatsApp us.",
    ],
  },
};

export function PrivacyContent() {
  const { lang } = useLang();
  const t = text[lang];
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold text-leaf-dark">{t.title}</h1>
      {t.body.map((p) => <p key={p} className="mt-3 text-lg">{p}</p>)}
    </main>
  );
}
