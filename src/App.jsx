// The design canvas from `Lately - Feed.dc.html`: a labelled header and the
// Feed screen shown in a Light and a Dark iOS device frame, side by side.
// Each frame hosts an independent, fully interactive instance of the app.

import { MONO } from './lately/theme.js';
import IOSDevice from './ios/IOSDevice.jsx';
import LatelyApp from './lately/LatelyApp.jsx';

const eyebrow = {
  fontFamily: MONO,
  fontSize: 11,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#6C7075',
};

function Frame({ label, theme }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={eyebrow}>{label}</div>
      <IOSDevice dark={theme === 'dark'}>
        <LatelyApp theme={theme} />
      </IOSDevice>
    </div>
  );
}

export default function App() {
  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '56px 64px 80px',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
        fontFamily: "'Instrument Sans', system-ui, sans-serif",
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={eyebrow}>Lately · ios v1 · screen 1 of 5</div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: '#16181A' }}>Feed</div>
      </div>

      <div style={{ display: 'flex', gap: 56, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <Frame label="Light" theme="light" />
        <Frame label="Dark" theme="dark" />
      </div>
    </div>
  );
}
