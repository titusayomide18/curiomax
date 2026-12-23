import type { Metadata } from "next";
import UnfilteredYou from "./unfiltered-you";

export const metadata: Metadata = {
  title: "The Unfiltered You",
  description: "A short, thoughtful snapshot of your social energy, decision style and everyday instincts."
};

export default function TheUnfilteredYouPage() {
  return <UnfilteredYou />;
}
