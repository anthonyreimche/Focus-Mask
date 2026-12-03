// The status bar's Focus toggle and its options card.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { DEFAULT_SENSITIVITY } from "../src/measure";
import { PREF_KEYS } from "../src/prefs";
import { React } from "../src/rt";
import { FocusToolbar } from "../src/Toolbar";
import { viewStore } from "../src/view";
import { fakeApi, type Rig } from "./support/fake-api";

let rig: Rig;
beforeEach(() => {
  rig = fakeApi();
  activate(rig.api);
});
afterEach(() => {
  cleanup();
  deactivate();
});

const toggleButton = () => screen.getByRole("button", { name: "Toggle focus mask" });
const optionsButton = () => screen.getByRole("button", { name: "Focus mask options" });

describe("the Focus toggle", () => {
  it("turns the mask on and off, and shows which", () => {
    render(<FocusToolbar />);
    expect(toggleButton().getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(toggleButton());
    expect(viewStore().getState().on).toBe(true);
    expect(toggleButton().getAttribute("aria-pressed")).toBe("true");
    expect(rig.viewValues).toHaveLength(1);
    fireEvent.click(toggleButton());
    expect(rig.viewValues.at(-1)).toBeNull();
  });

  it("names its shortcut", () => {
    render(<FocusToolbar />);
    expect(toggleButton().title).toContain("Shift+F");
  });

  it("draws both buttons as the status bar's own", () => {
    render(<FocusToolbar />);
    expect(toggleButton().hasAttribute("data-status-button")).toBe(true);
    expect(optionsButton().hasAttribute("data-status-button")).toBe(true);
  });

  it("sits beside its ▾ with hit boxes that touch, as core spaces its status words", () => {
    render(<FocusToolbar />);
    // Each status word's hit box overhangs its layout box by 4 px a side, so two
    // touch, and never overlap, 8 px apart: core's Fit and zoom stops (gap-2).
    const pair = toggleButton().parentElement;
    expect(pair?.contains(optionsButton())).toBe(true);
    expect(pair?.style.gap).toBe("8px");
  });

  it("follows the shortcut", () => {
    render(<FocusToolbar />);
    act(() => rig.keys[0].handler());
    expect(toggleButton().getAttribute("aria-pressed")).toBe("true");
  });
});

describe("the options card", () => {
  it("opens with the sensitivity, style and colour", () => {
    render(<FocusToolbar />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(optionsButton());
    const card = screen.getByRole("dialog", { name: "Focus mask options" });
    const [slider] = rig.sliders(card);
    expect(slider).toMatchObject({ label: "Sensitivity", value: DEFAULT_SENSITIVITY, min: 0, max: 100, defaultValue: DEFAULT_SENSITIVITY });
    expect(screen.getByRole("button", { name: "Tint" }).getAttribute("aria-pressed")).toBe("true");
    expect((screen.getByRole("combobox", { name: "Highlight colour" }) as HTMLSelectElement).value).toBe("green");
  });

  it("saves each change as a view preference", () => {
    render(<FocusToolbar />);
    fireEvent.click(optionsButton());
    const card = screen.getByRole("dialog");
    act(() => rig.sliders(card)[0].onChange(75));
    fireEvent.click(screen.getByRole("button", { name: "Edges" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Highlight colour" }), { target: { value: "red" } });
    expect(Object.fromEntries(rig.settings)).toEqual({
      [PREF_KEYS.sensitivity]: 75,
      [PREF_KEYS.style]: "edges",
      [PREF_KEYS.colour]: "red",
    });
    expect(viewStore().getState().prefs).toEqual({ sensitivity: 75, style: "edges", colour: "red" });
    expect(screen.getByRole("button", { name: "Edges" }).getAttribute("aria-pressed")).toBe("true");
    expect(rig.develop.getState().paramBag).toEqual({});
  });

  it("gives the sensitivity slider core's full-width label, so the word is never cut off", () => {
    render(<FocusToolbar />);
    fireEvent.click(optionsButton());
    expect(rig.sliders(screen.getByRole("dialog"))[0].compact).toBeFalsy();
  });

  it("stores a typed sensitivity snapped to its whole-number step", () => {
    render(<FocusToolbar />);
    fireEvent.click(optionsButton());
    act(() => rig.sliders(screen.getByRole("dialog"))[0].onChange(37.6));
    expect(rig.settings.get(PREF_KEYS.sensitivity)).toBe(38);
    expect(viewStore().getState().prefs.sensitivity).toBe(38);
  });

  it("opens in core's popover, above and lined up with the right of the Focus pair", () => {
    render(<FocusToolbar />);
    fireEvent.click(optionsButton());
    const popover = rig.popover();
    expect(popover).toMatchObject({ open: true, ariaLabel: "Focus mask options", placement: "top-end", width: 232 });
    const anchor = popover?.anchor?.current;
    expect(anchor?.contains(toggleButton())).toBe(true);
    expect(anchor?.contains(optionsButton())).toBe(true);
  });

  it("closes when the popover asks, as on Esc or a press outside it", () => {
    render(<FocusToolbar />);
    fireEvent.click(optionsButton());
    expect(optionsButton().getAttribute("aria-expanded")).toBe("true");
    act(() => rig.popover()?.onClose());
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(optionsButton().getAttribute("aria-expanded")).toBe("false");
  });

  it("closes from its own button", () => {
    render(<FocusToolbar />);
    fireEvent.click(optionsButton());
    fireEvent.click(optionsButton());
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
