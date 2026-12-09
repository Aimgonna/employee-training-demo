"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  readWalkthroughStatus,
  walkthroughChannel,
  walkthroughSteps,
  walkthroughGroups,
  type WalkthroughCommand,
  type WalkthroughStatus,
} from "@/lib/onboarding/walkthrough";
import s from "./Walkthrough.module.scss";

export function OnboardingWalkthrough() {
  const frame = useRef<HTMLIFrameElement>(null);
  const guideDialog = useRef<HTMLDialogElement>(null);
  const desktopGuideToggle = useRef<HTMLButtonElement>(null);
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [guideCollapsed, setGuideCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [status, setStatus] = useState<WalkthroughStatus | null>(null);
  const step = status?.step ?? 0;
  const current = walkthroughSteps[step];
  const busy = !status || status.busy;

  function send(command: WalkthroughCommand) {
    frame.current?.contentWindow?.postMessage(command, window.location.origin);
  }
  function navigate(next: number) {
    if (busy) return;
    guideDialog.current?.close();
    send({ channel: walkthroughChannel, type: "navigate", step: next });
  }

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.current?.contentWindow
      )
        return;
      const next = readWalkthroughStatus(event.data);
      if (next) {
        setStatus(next);
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1280px)");
    function closeOnWide() {
      if (wide.matches && guideDialog.current?.open) {
        guideDialog.current.close();
        desktopGuideToggle.current?.focus();
      }
    }
    wide.addEventListener("change", closeOnWide);
    return () => wide.removeEventListener("change", closeOnWide);
  }, []);

  return (
    <main className={s.walkthrough} data-guide-collapsed={guideCollapsed}>
      <a className={s.skipLink} href="#sample-frame">
        Skip to interactive sample
      </a>
      <header className={s.toolbar}>
        <div className={s.identity}>
          <Link
            href="https://aimgonna.com/outsourcing/onboarding"
            className={s.backLink}
            aria-label="Back to onboarding demo overview"
          >
            ←
          </Link>
          <div>
            <h1>Employee training walkthrough</h1>
            <p>Create training. Learn it. See team progress.</p>
          </div>
        </div>
        <div className={s.tools}>
          <button
            ref={desktopGuideToggle}
            className={s.guideVisibility}
            aria-expanded={!guideCollapsed}
            aria-controls="walkthrough-sidebar"
            onClick={() => setGuideCollapsed(!guideCollapsed)}
          >
            {guideCollapsed ? "Demo guide" : "Hide guide"}
          </button>
          <button
            className={s.guideDrawerTrigger}
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls="walkthrough-guide-dialog"
            onClick={() => {
              guideDialog.current?.showModal();
              setDrawerOpen(true);
            }}
          >
            Demo guide
          </button>
          <fieldset className={s.deviceToggle}>
            <legend className={s.srOnly}>Preview screen size</legend>
            {(["desktop", "phone"] as const).map((size) => (
              <label key={size}>
                <input
                  type="radio"
                  name="preview-device"
                  value={size}
                  checked={device === size}
                  onChange={() => setDevice(size)}
                />
                <span>{size === "desktop" ? "Desktop" : "Phone"}</span>
              </label>
            ))}
          </fieldset>
          <button
            className={s.reset}
            disabled={busy}
            onClick={() => send({ channel: walkthroughChannel, type: "reset" })}
          >
            ↺ Reset sample
          </button>
        </div>
      </header>

      <div className={s.workspace}>
        <aside
          id="walkthrough-sidebar"
          className={s.sidebar}
          aria-label="Walkthrough guidance"
        >
          <WalkthroughGuide
            step={step}
            busy={busy}
            visible={!guideCollapsed}
            titleId="walkthrough-sidebar-title"
            onNavigate={navigate}
            onClose={() => setGuideCollapsed(true)}
          />
        </aside>

        <dialog
          ref={guideDialog}
          id="walkthrough-guide-dialog"
          className={s.guideDrawer}
          aria-labelledby="walkthrough-dialog-title"
          onClose={() => setDrawerOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) guideDialog.current?.close();
          }}
        >
          <div className={s.guideDrawerContent}>
            <WalkthroughGuide
              step={step}
              busy={busy}
              visible={drawerOpen}
              titleId="walkthrough-dialog-title"
              onNavigate={navigate}
              onClose={() => guideDialog.current?.close()}
            />
          </div>
        </dialog>

        <section className={s.stage} aria-label="Interactive sample preview">
          <div className={s.frame} data-device={device}>
            <div className={s.frameBar} aria-hidden="true">
              <span className={s.windowDots}>● ● ●</span>
              <span>Training studio / {current.short}</span>
              <span className={s.liveDot}>Live sample</span>
            </div>
            <iframe
              ref={frame}
              id="sample-frame"
              title="Interactive onboarding sample"
              src="/preview"
              onLoad={() => send({ channel: walkthroughChannel, type: "sync" })}
            />
          </div>
          <div className={s.stageFooter}>
            <span>
              {status
                ? `${current.short} · ${device === "phone" ? "Phone view" : "Desktop view"}`
                : "Opening the sample…"}
            </span>
            <Link href="https://aimgonna.com/outsourcing/onboarding#inquiry">
              Build this for your team ↗
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function WalkthroughGuide({
  step,
  busy,
  visible,
  titleId,
  onNavigate,
  onClose,
}: {
  step: number;
  busy: boolean;
  visible: boolean;
  titleId: string;
  onNavigate: (step: number) => void;
  onClose: () => void;
}) {
  const sidebarScroll = useRef<HTMLDivElement>(null);
  const activeStep = useRef<HTMLLIElement>(null);
  const groupIndex = walkthroughSteps[step].group;

  useEffect(() => {
    if (!visible) return;
    if (groupIndex === 0) sidebarScroll.current?.scrollTo({ top: 0 });
    else activeStep.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [groupIndex, visible]);

  function instructions(index: number) {
    const item = walkthroughSteps[index];
    return (
      <>
        <h3>What you can do</h3>
        <ul className={s.features} role="list">
          {walkthroughGroups[item.group].features.map((feature) => (
            <li key={feature}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m3 8 3 3 7-7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <h3>Try this</h3>
        <ol className={s.actions} role="list">
          {item.actions.map((action, i) => (
            <li key={action}>
              <span className={s.actionNumber} aria-hidden="true">
                {i + 1}
              </span>
              <span>{action}</span>
            </li>
          ))}
        </ol>
      </>
    );
  }

  return (
    <>
      <header className={s.guideHeader}>
        <h2 id={titleId}>Demo guide</h2>
        <button aria-label="Close demo guide" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <div className={s.sidebarScroll} ref={sidebarScroll}>
        <div className={s.intro}>
          <p>
            Explore four parts of the workflow. Pick any screen to try it.
          </p>
        </div>
        <nav aria-label="Walkthrough steps">
          <ol className={s.flow}>
            {walkthroughGroups.map((feature, i) => (
              <li
                key={feature.name}
                ref={i === groupIndex ? activeStep : undefined}
                data-active={i === groupIndex}
              >
                <div className={s.stepHeading}>
                  <span className={s.stepNumber}>0{i + 1}</span>
                  <h2>{feature.name}</h2>
                </div>
                <div className={s.screenButtons}>
                  {walkthroughSteps.map((screen, index) => screen.group === i && (
                    <button
                      key={screen.id}
                      className={s.screenButton}
                      aria-current={step === index ? "step" : undefined}
                      disabled={busy}
                      onClick={() => onNavigate(index)}
                    >
                      {screen.short}
                    </button>
                  ))}
                </div>
                {i === groupIndex && (
                  <div className={s.instructions}>{instructions(step)}</div>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <p className={s.sampleNote}>
          Fictional support-team materials. Prepared sample content; no live
          AI generation.
        </p>
      </div>
      <div className={s.sidebarFooter}>
        <nav className={s.pager} aria-label="Walkthrough navigation">
          <button
            disabled={busy || step === 0}
            onClick={() => onNavigate(step - 1)}
          >
            ← Back
          </button>
          <span aria-live="polite">
            Screen {step + 1} / {walkthroughSteps.length}
          </span>
          <button
            className={s.next}
            disabled={busy || step === walkthroughSteps.length - 1}
            onClick={() => onNavigate(step + 1)}
          >
            Next →
          </button>
        </nav>
        <p>
          {busy
            ? "Finish the open edit or confirmation to continue."
            : "The guidance follows your progress in the app."}
        </p>
        <Link href="https://aimgonna.com/outsourcing/onboarding#guide">
          Use this with your own materials ↗
        </Link>
      </div>
    </>
  );
}
