import type { Metadata } from "next";
import { SwitchWordsApp } from "@/components/practice/SwitchWordsApp";
import { ToolHeader } from "@/components/ToolHeader";

export const metadata: Metadata = {
  title: "Switch Words & Remedies — Ask Sadhak for What You're Going Through",
  description: "Describe your situation and Sadhak gives you suitable switch words, Bach flower remedies, sacred sounds and healing practices, with how to use them.",
};

export default function SwitchWordsPage() {
  return (
    <ToolHeader label="sw.label" title="sw2.title" lead="sw2.lead">
      <SwitchWordsApp />
    </ToolHeader>
  );
}
