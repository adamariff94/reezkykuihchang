import type { Metadata } from "next";
import { PrivacyContent } from "@/components/PrivacyContent";

export const metadata: Metadata = { title: "Privasi / Privacy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return <PrivacyContent />;
}
