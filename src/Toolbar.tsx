// The Develop status bar's Focus toggle, beside the view toggles (Assess,
// Proof), with a small options card above it: sensitivity, style and colour,
// saved as view preferences.

import { React, api } from "./rt";
import { TOGGLE_ACTION } from "./ids";
import { DEFAULT_SENSITIVITY } from "./measure";
import { COLOURS, PREF_KEYS, STYLE_LABELS, snapSensitivity, type ColourId, type Style } from "./prefs";
import { viewStore } from "./view";

// A StatusButton's hit box overhangs it by 4 px a side, so two of them touch,
// without overlapping, at core's own status-bar spacing.
const STATUS_GAP = 8;

function Options() {
  const { Field, SegmentedControl, Select, Stack } = api.ui;
  const { Slider } = api.components;
  const prefs = viewStore()((s) => s.prefs);
  const t = api.i18n.useT();
  return (
    <Stack gap={8}>
      <Slider
        label={t("Sensitivity")}
        value={prefs.sensitivity}
        min={0}
        max={100}
        step={1}
        defaultValue={DEFAULT_SENSITIVITY}
        onChange={(v) => api.settings.set(PREF_KEYS.sensitivity, snapSensitivity(v))}
      />
      <Field label={t("Style")}>
        <SegmentedControl
          value={prefs.style}
          onChange={(v) => api.settings.set(PREF_KEYS.style, v)}
          options={(Object.keys(STYLE_LABELS) as Style[]).map((value) => ({ value, label: t(STYLE_LABELS[value]) }))}
        />
      </Field>
      <Field label={t("Colour")}>
        <Select
          value={prefs.colour}
          ariaLabel={t("Highlight colour")}
          onChange={(v) => api.settings.set(PREF_KEYS.colour, v)}
          options={(Object.keys(COLOURS) as ColourId[]).map((value) => ({ value, label: t(COLOURS[value].label) }))}
        />
      </Field>
    </Stack>
  );
}

export function FocusToolbar() {
  const store = viewStore();
  const on = store((s) => s.on);
  const toggle = store((s) => s.toggle);
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  const pair = React.useRef<HTMLSpanElement>(null);
  const { StatusButton } = api.ui;
  const { Popover } = api.components;
  const combo = api.keybindings.getBinding(TOGGLE_ACTION);
  const t = api.i18n.useT();
  return (
    <span ref={pair} style={{ display: "inline-flex", alignItems: "center", gap: STATUS_GAP }}>
      <StatusButton
        pressed={on}
        onClick={toggle}
        aria-label={t("Toggle focus mask")}
        title={
          combo
            ? t("Focus mask ({combo}): highlight what is in sharp focus", { combo })
            : t("Focus mask: highlight what is in sharp focus")
        }
      >
        {t("Focus")}
      </StatusButton>
      <StatusButton
        expanded={open}
        onClick={() => setOpen(!open)}
        aria-label={t("Focus mask options")}
        title={t("Focus mask options")}
      >
        ▾
      </StatusButton>
      <Popover open={open} onClose={close} ariaLabel={t("Focus mask options")} anchor={pair} placement="top-end" width={232}>
        <Options />
      </Popover>
    </span>
  );
}
