import { useRef, useState, useSyncExternalStore } from "react";
import { Settings, X, Sun, Moon, Monitor, Check } from "lucide-react";
import { createPortal } from "react-dom";
import Brand from "./Brand";
const initial = "#ef5020",
  accents = [
    "#db3047",
    initial,
    "#dc9a09",
    "#2e9663",
    "#009eae",
    "#2473d8",
    "#7652c8",
    "#ca4196",
  ];
const root = document.documentElement;
const get = (key: string) => {
  try {
    return localStorage.getItem("propertyiq:" + key);
  } catch {
    return null;
  }
};
const valid = (v: string | null): v is string =>
  !!v && /^#[a-f0-9]{6}$/i.test(v);
const channel = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const lum = (v: number[]) =>
  v.reduce((s, c, i) => s + [0.2126, 0.7152, 0.0722][i] * channel(c / 255), 0);
const rgb = (s: string) =>
  [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
function readable(hex: string, dark: boolean, threshold: number) {
  const original = rgb(hex),
    surface = lum(rgb(dark ? "#252927" : "#f2f3ef"));
  let color = original;
  for (let step = 1; step <= 100; step++) {
    const l = lum(color);
    if (
      (Math.max(l, surface) + 0.05) / (Math.min(l, surface) + 0.05) >=
      threshold
    )
      break;
    color = original.map((c) =>
      Math.round(c + (((dark ? 255 : 0) - c) * step) / 100),
    );
  }
  return "#" + color.map((v) => v.toString(16).padStart(2, "0")).join("");
}
let accent = get("accent");
if (!valid(accent)) accent = initial;
function refresh() {
  const dark = root.dataset.theme === "dark",
    color = accent || initial;
  root.style.setProperty("--pi-accent", color);
  root.style.setProperty("--pi-mark", readable(color, dark, 3));
  root.style.setProperty("--pi-link", readable(color, dark, 4.6));
  root.style.setProperty("--pi-link-light", readable(color, false, 4.6));
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (meta) meta.content = dark ? "#151816" : "#fdfdfb";
}
refresh();
window.addEventListener("propertyiq:theme", refresh);
window.addEventListener("storage", (e) => {
  if (e.key === "propertyiq:accent") {
    accent = valid(e.newValue) ? e.newValue : initial;
    refresh();
    window.dispatchEvent(new Event("propertyiq:theme"));
  }
});
function subscribe(cb: () => void) {
  window.addEventListener("propertyiq:theme", cb);
  return () => window.removeEventListener("propertyiq:theme", cb);
}
function snapshot() {
  return (get("theme") || "system") + ":" + accent + ":" + root.dataset.theme;
}
export default function Appearance() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, color] = useSyncExternalStore(subscribe, snapshot).split(":");
  const [draft, edit] = useState(color);
  const [failed, warn] = useState(false);
  function save(key: string, value: string) {
    try {
      if (value === "system") localStorage.removeItem("propertyiq:" + key);
      else localStorage.setItem("propertyiq:" + key, value);
    } catch {
      warn(true);
    }
    if (key === "accent") {
      accent = value;
      edit(value);
    } else
      root.dataset.theme =
        value === "system"
          ? matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : value;
    window.dispatchEvent(new Event("propertyiq:theme"));
  }
  return (
    <>
      <button
        type="button"
        className="pi-settings"
        aria-label="Settings"
        title="Settings"
        onClick={() => {
          edit(color);
          dialog.current?.showModal();
        }}
      >
        <Settings size={20} />
      </button>
      {createPortal(
        <dialog className="pi-dialog" ref={dialog} aria-labelledby="pi-pref">
          <div className="pi-preferences">
            <div className="pi-row">
              <span className="brand">
                <Brand />
              </span>
              <button
                type="button"
                aria-label="Close settings"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <h2 id="pi-pref">Settings</h2>
            <h3>Appearance</h3>
            <div className="pi-modes">
              {(
                [
                  ["light", "Light", Sun],
                  ["dark", "Dark", Moon],
                  ["system", "System", Monitor],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mode === id}
                  onClick={() => save("theme", id)}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
            <h3>Accent color</h3>
            <p>
              Choose a swatch or mix your own. The logo and controls adjust for
              contrast. Profit and loss colors stay consistent.
            </p>
            <div className="pi-swatches">
              {accents.map((c, i) => (
                <button
                  key={c}
                  aria-label={
                    [
                      "Red",
                      "Orange",
                      "Gold",
                      "Green",
                      "Teal",
                      "Blue",
                      "Purple",
                      "Pink",
                    ][i]
                  }
                  aria-pressed={color === c}
                  style={{ background: c }}
                  onClick={() => save("accent", c)}
                >
                  {color === c && <Check size={18} />}
                </button>
              ))}
            </div>
            <div className="pi-custom">
              <input
                type="color"
                value={color}
                aria-label="Custom accent color"
                onChange={(e) => save("accent", e.target.value)}
              />
              <label>
                Hex color
                <input
                  value={draft}
                  spellCheck={false}
                  maxLength={7}
                  onChange={(e) => {
                    const v = e.target.value;
                    edit(v);
                    if (valid(v)) save("accent", v.toLowerCase());
                  }}
                  onBlur={() => edit(color)}
                />
              </label>
            </div>
            <p role="status">
              {failed
                ? "Storage unavailable. Changes apply to this tab only."
                : "Preferences are saved in this browser."}
            </p>
            <div className="pi-row">
              <button
                type="button"
                onClick={() => {
                  save("accent", initial);
                  save("theme", "system");
                }}
              >
                Restore defaults
              </button>
              <button
                className="pi-primary"
                type="button"
                onClick={() => dialog.current?.close()}
              >
                Done
              </button>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
