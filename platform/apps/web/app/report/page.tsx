import type { Metadata } from "next";
import { ReportApp } from "@/components/report/ReportApp";

export const metadata: Metadata = {
  title: "Your Free Kundli & Numerology Report (PDF)",
  description: "Your Vedic birth chart, nakshatra, dashas, Navamsa, Ishta Devata, house strengths and numerology, each explained, as a free PDF.",
  robots: { index: false },
};

export default function ReportPage() {
  return <ReportApp />;
}
