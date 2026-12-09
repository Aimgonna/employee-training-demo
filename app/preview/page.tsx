import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { OnboardingPreview } from "@/components/Demos/OnboardingPreview";

const studioFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-training",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Training studio sample — aimgonna",
  robots: { index: false, follow: true },
};

export default function PreviewPage() {
  return <OnboardingPreview fontClassName={studioFont.variable} />;
}
