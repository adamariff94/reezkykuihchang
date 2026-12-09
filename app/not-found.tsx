import Link from "next/link";
import { ChangMark, SectionTitle } from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      <ChangMark className="h-24 w-24" />
      <div className="mt-4"><SectionTitle as="h1">Page not found</SectionTitle></div>
      <p className="mt-4 text-lg">This page doesn&apos;t exist, but our chang do.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/order" className="flex h-14 items-center rounded-full bg-chili px-6 text-lg font-extrabold text-white shadow-[0_4px_0_#8e1b1b]">Order now</Link>
        <Link href="/" className="flex h-14 items-center rounded-full border-2 border-leaf px-6 text-lg font-bold text-leaf">Home</Link>
      </div>
    </main>
  );
}
