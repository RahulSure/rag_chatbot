import type { Metadata } from "next";
import { LegalDocView } from "@/components/legal/LegalDocView";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "What Sadhak is and is not, the Ganga's rules, and the terms of the free trial.",
};

export default function TermsPage() {
  return <LegalDocView which="terms" />;
}
