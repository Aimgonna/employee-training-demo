"use client";
import dynamic from "next/dynamic";
import { MobileScrollIndicators } from "./MobileScrollIndicators";
import s from "./TrainingStudio.module.scss";

const Sample = dynamic(
  () =>
    import("./OnboardingWorkspace").then(
      (module) => module.OnboardingWorkspace,
    ),
  {
    ssr: false,
    loading: () => (
      <p className={s.previewLoading} role="status">
        Opening your sample workspace…
      </p>
    ),
  },
);

export function OnboardingPreview({
  fontClassName,
}: {
  fontClassName: string;
}) {
  return (
    <main className={fontClassName} aria-label="Interactive training workspace">
      <MobileScrollIndicators />
      <Sample />
      <noscript>
        This interactive sample needs JavaScript.{" "}
        <a href="https://aimgonna.com/outsourcing/onboarding#guide" target="_top">
          Read the guide and get the prompt.
        </a>
      </noscript>
    </main>
  );
}
