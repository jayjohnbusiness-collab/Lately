// Design tokens for Lately, extracted verbatim from `Lately - Feed.dc.html`.
// The prototype ships the screen twice — a Light pane and a Dark pane — with
// every color hard-coded. Those two palettes are collapsed here into one theme
// object so a single set of components can render either pane.

export const FONT = "'Instrument Sans', system-ui, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, monospace";

export const THEMES = {
  light: {
    dark: false,
    bg: '#F4F5F2',
    deviceBg: '#F2F2F7',
    text: '#16181A',
    muted: '#6C7075',
    border: '#E1E3DE',
    card: '#FFFFFF',
    accent: '#7A2E3B',
    accentBg: '#F2E7E9',
    accentFg: '#FFFFFF',
    check: '#46586B',
    scrim: 'rgba(22,24,26,0.32)',
    previewPlaceholder: '#A6ABA4',
    // hatched placeholder fills
    photo: 'repeating-linear-gradient(135deg, #ECEEE9 0 7px, #F4F5F2 7px 14px)',
    photoSm: 'repeating-linear-gradient(135deg, #ECEEE9 0 6px, #F4F5F2 6px 12px)',
    photoAlt: 'repeating-linear-gradient(135deg, #E7E9E4 0 6px, #F4F5F2 6px 12px)',
    avatar: 'repeating-linear-gradient(135deg, #E4E6E1 0 6px, #F4F5F2 6px 12px)',
    avatarSm: 'repeating-linear-gradient(135deg, #E4E6E1 0 5px, #F4F5F2 5px 10px)',
    blurA: 'repeating-linear-gradient(135deg, #DFE1DC 0 9px, #F4F5F2 9px 18px)',
    blurB: 'repeating-linear-gradient(135deg, #E4E6E1 0 9px, #F4F5F2 9px 18px)',
  },
  dark: {
    dark: true,
    bg: '#121311',
    deviceBg: '#000000',
    text: '#E9EAE5',
    muted: '#8A8E88',
    border: '#2A2C29',
    card: '#1C1E1B',
    accent: '#C4697A',
    accentBg: '#2A1E21',
    accentFg: '#121311',
    check: '#7E93A8',
    scrim: 'rgba(22,24,26,0.32)',
    previewPlaceholder: '#5C605A',
    photo: 'repeating-linear-gradient(135deg, #1E201D 0 7px, #171916 7px 14px)',
    photoSm: 'repeating-linear-gradient(135deg, #1E201D 0 6px, #171916 6px 12px)',
    photoAlt: 'repeating-linear-gradient(135deg, #24261F 0 6px, #171916 6px 12px)',
    avatar: 'repeating-linear-gradient(135deg, #24261F 0 6px, #1C1E1B 6px 12px)',
    avatarSm: 'repeating-linear-gradient(135deg, #24261F 0 5px, #1C1E1B 5px 10px)',
    blurA: 'repeating-linear-gradient(135deg, #24261F 0 9px, #171916 9px 18px)',
    blurB: 'repeating-linear-gradient(135deg, #1E201D 0 9px, #171916 9px 18px)',
  },
};

// Selected-vs-unselected pill/card styling (chips, mode toggles, plan cards…).
export const pill = (t, on) => ({
  background: on ? t.accentBg : 'transparent',
  borderColor: on ? t.accent : t.border,
});

// On/off state label color.
export const stateColor = (t, on) => (on ? t.accent : t.muted);

// Primary CTA that is disabled until a choice is made (e.g. "Send report").
export const ctaFill = (t, active) =>
  active
    ? { background: t.accent, borderColor: t.accent, color: t.accentFg }
    : { background: 'transparent', borderColor: t.border, color: t.muted };
