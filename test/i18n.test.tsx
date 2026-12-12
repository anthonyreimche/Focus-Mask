// Focus Mask in the interface's language (Safelight 3.2.11, #326). Its text is
// keyed by the English: the toolbar reads it through api.i18n, and what it
// registers (the shortcut, Preferences ▸ Focus Mask) Safelight translates
// under the same keys. Every locale file translates every key it shows.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { React } from "../src/rt";
import { FocusToolbar } from "../src/Toolbar";
import manifest from "../safelight.json";
import { fakeApi } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(() => {
  cleanup();
  deactivate();
});

/** Every key Focus Mask shows: what it registers, and what its toolbar asks
 *  for with its options open, with and without a shortcut. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const rig = fakeApi();
  activate(rig.api);
  for (const k of rig.keys) keys.add(k.label);
  for (const s of rig.settingsSections) {
    if (s.title) keys.add(s.title);
    for (const f of s.fields) {
      keys.add(f.label);
      if (f.hint) keys.add(f.hint);
      if (f.type === "select") for (const o of f.options) keys.add(o.label);
    }
  }
  render(<FocusToolbar />);
  fireEvent.click(screen.getByRole("button", { name: "Focus mask options" }));
  cleanup();
  rig.keys.length = 0;
  render(<FocusToolbar />);
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Focus Mask in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the toggle and its options in the language in use", () => {
    const de = locale("de");
    const rig = fakeApi({ language: "de", messages: de });
    activate(rig.api);
    render(<FocusToolbar />);
    const toggle = screen.getByRole("button", { name: de["Toggle focus mask"] });
    expect(toggle.textContent).toBe(de.Focus);
    expect(toggle.title).toBe(de["Focus mask ({combo}): highlight what is in sharp focus"].replace("{combo}", "Shift+F"));
    fireEvent.click(screen.getByRole("button", { name: de["Focus mask options"] }));
    expect(rig.sliders(document.body).map((s) => s.label)).toEqual([de.Sensitivity]);
    const colours = [...(screen.getByLabelText(de["Highlight colour"]) as HTMLSelectElement).options].map((o) => o.textContent);
    expect(colours).toContain(de.Green);
    expect(screen.getByRole("button", { name: de.Edges })).toBeDefined();
  });
});
