"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./ui";
import s from "./WorkspaceSelect.module.scss";

/** A select-only combobox. The popover stays in the workspace's theme and top layer. */
export function WorkspaceSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  showLabel = false,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  showLabel?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const typed = useRef({ text: "", time: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));

  const position = useCallback(() => {
    if (!trigger.current || !popup.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const gap = 8;
    const edge = 12;
    const width = Math.min(Math.max(rect.width, 240), window.innerWidth - edge * 2);
    const below = window.innerHeight - rect.bottom - gap - edge;
    const above = rect.top - gap - edge;
    const flip = below < 240 && above > below;
    const height = Math.max(0, Math.min(320, flip ? above : below));
    Object.assign(popup.current.style, {
      width: `${width}px`,
      maxHeight: `${height}px`,
      left: `${Math.max(edge, Math.min(rect.left, window.innerWidth - width - edge))}px`,
      top: flip ? "auto" : `${rect.bottom + gap}px`,
      bottom: flip ? `${window.innerHeight - rect.top + gap}px` : "auto",
    });
  }, []);

  function show(index = selected) {
    if (!options.length) return;
    setActive(index);
    position();
    popup.current?.showPopover();
    setOpen(true);
  }

  function close() {
    popup.current?.hidePopover();
    setOpen(false);
    typed.current = { text: "", time: 0 };
  }

  function choose(index: number) {
    if (options[index]) onChange(options[index].value);
    close();
  }

  useEffect(() => {
    if (!open) return;
    const dismissOnScroll = (event: Event) => {
      if (event.target instanceof Node && popup.current?.contains(event.target)) return;
      popup.current?.hidePopover();
    };
    window.addEventListener("resize", position);
    window.addEventListener("scroll", dismissOnScroll, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", dismissOnScroll, true);
    };
  }, [open, position]);

  useEffect(() => {
    if (open) optionRefs.current[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Tab") {
      if (open) choose(active);
      return;
    }
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (event.key === "Enter" || event.key === " ") {
        if (open) choose(active);
        else show();
      } else if (event.key === "Home") {
        show(0);
      } else if (event.key === "End") {
        show(options.length - 1);
      } else if (!open) {
        show();
      } else {
        setActive((index) => Math.max(0, Math.min(options.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
      }
      return;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const now = Date.now();
    const text = (now - typed.current.time < 700 ? typed.current.text : "") + event.key.toLowerCase();
    typed.current = { text, time: now };
    const query = [...text].every((char) => char === text[0]) ? text[0] : text;
    const start = query.length === 1 ? (open ? active : selected) + 1 : 0;
    for (let offset = 0; offset < options.length; offset++) {
      const index = (start + offset) % options.length;
      if (options[index].label.toLowerCase().startsWith(query)) {
        show(index);
        break;
      }
    }
  }

  return (
    <div className={`${s.select} ${showLabel ? s.field : ""}`}>
      <span id={`${id}-label`} className={showLabel ? s.label : "sr-only"}>{label}</span>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        className={s.trigger}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        disabled={!options.length}
        onClick={() => {
          trigger.current?.focus({ preventScroll: true });
          if (open) close();
          else show();
        }}
        onKeyDown={onKeyDown}
        onBlur={() => { if (open) close(); }}
      >
        <span id={`${id}-value`} className={s.value}>{options[selected]?.label}</span>
        <svg className={s.chevron} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        ref={popup}
        popover="auto"
        className={s.popup}
        onToggle={(event) => setOpen(event.newState === "open")}
        onPointerDown={(event) => event.preventDefault()}
      >
        <div className={s.menuLabel} aria-hidden="true">{label}</div>
        <div id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`}>
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-option-${index}`}
              ref={(element) => { optionRefs.current[index] = element; }}
              role="option"
              aria-selected={option.value === value}
              data-active={active === index}
              className={s.option}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              <span className={s.check}>{option.value === value && <Icon name="check" size={16} />}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
