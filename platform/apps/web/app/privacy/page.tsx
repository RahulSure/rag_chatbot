import type { Metadata } from "next";
import { LegalDocView } from "@/components/legal/LegalDocView";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Sadhak keeps about you, why, and how to have it removed.",
};

export default function PrivacyPage() {
  return <LegalDocView which="privacy" />;
}
