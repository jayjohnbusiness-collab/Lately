// Full-screen profile overlay — a faithful port of the imported
// `Lately - Profile.dc.html` component. Opened from a feed prompt card or a
// Discover prompt tile.

import { FONT, MONO } from './theme.js';
import { BackIcon, ShareIcon } from './icons.jsx';

export default function ProfileDetail({ t, profile, onBack }) {
  const { name = 'Priya', age = 29, distance = '1 mi', label, answer } = profile;
  const promptLabel = label ?? 'The last thing I got obsessed with';
  const promptAnswer = answer ?? 'Learning to make a decent loaf of bread.';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: t.bg,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: FONT,
      }}
    >
      <header
        style={{
          padding: '62px 20px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: t.bg,
          borderBottom: `1px solid ${t.border}`,
          flexShrink: 0,
        }}
      >
        <button
          onClick={onBack}
          style={{ width: 44, height: 44, marginLeft: -12, border: 0, background: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <BackIcon color={t.text} />
        </button>
        <div style={{ width: 44, height: 44, marginRight: -12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ShareIcon color={t.text} />
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', paddingBottom: 40 }}>
        <div style={{ padding: '24px 20px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 76, height: 76, borderRadius: 999, border: `1px solid ${t.border}`, background: t.avatar, flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>{name}</span>
                <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{age}</span>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{distance} away · active today</span>
            </div>
          </div>

          <article style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '24px 20px' }}>
            <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>{promptLabel}</div>
            <p style={{ margin: '16px 0 0', fontSize: 24, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.28, color: t.text, textWrap: 'pretty' }}>{promptAnswer}</p>
          </article>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['Non-smoker', 'Sometimes drinks', 'Wants kids'].map((a) => (
              <span key={a} style={{ border: `1px solid ${t.border}`, borderRadius: 10, padding: '7px 11px', fontSize: 13, color: t.text }}>
                {a}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ aspectRatio: '1', background: t.photo }} />
          ))}
        </div>

        <div style={{ padding: '24px 20px 0', display: 'flex', gap: 20 }}>
          <span style={{ fontSize: 13, color: t.muted }}>Report</span>
          <span style={{ fontSize: 13, color: t.muted }}>Block</span>
        </div>
      </div>
    </div>
  );
}
