// Lately — the full interactive app screen, themed light or dark.
//
// This is a faithful port of the single Feed prototype (`Lately - Feed.dc.html`).
// The prototype rendered the screen twice (Light + Dark panes) driven by one
// logic component; here a single themed component is rendered once per frame,
// so each device is an independent, self-contained instance of the app.

import { useRef, useState } from 'react';
import { FONT, MONO, THEMES, pill, stateColor, ctaFill } from './theme.js';
import {
  ChatIcon, CommentIcon, HeartIcon, FeedIcon, SearchIcon, PlusIcon, BackIcon, CheckIcon,
} from './icons.jsx';
import ProfileDetail from './ProfileDetail.jsx';
import {
  POSTS, DISCOVER, POST_QUESTIONS, POST_SHOTS, ME_GRID, REPORT_CATS, EDIT_ATTRS,
  VALUE_GROUPS, DEFAULT_ANSWERS, INITIAL_MSGS, INITIAL_BLOCKED, LIKES_CAP, TOTAL_LIKES,
} from './data.js';

const CHAT_UNREAD = true;

const INITIAL = {
  liked: {},
  used: 0,
  tab: 'Feed',
  sheet: null,
  draft: '',
  chips: {},
  discoverFilterOpen: false,
  msgDraft: '',
  msgs: INITIAL_MSGS,
  typing: false,
  profile: null,
  premiumSheet: null,
  previewOpen: false,
  previewAs: 'profile',
  editOpen: false,
  saved: false,
  heightIn: 70,
  attrs: ['Non-smoker', 'Sometimes drinks', 'Wants kids'],
  slots: [true, true, true, true, false, false],
  editAnswers: {},
  blockedOpen: false,
  blocked: INITIAL_BLOCKED,
  lastUnblocked: null,
  safetyOpen: false,
  safetyView: 'root',
  reportPick: null,
  hideContacts: false,
  prefsOpen: false,
  seek: 'everyone',
  ageMin: 24,
  ageMax: 34,
  distance: 10,
  prefFlags: {},
  values: {},
  accountOpen: false,
  plan: 'year',
  premium: false,
  paused: false,
  chat: null,
  chatAction: null,
  alsoBlock: false,
  chatResult: null,
  inbox: null,
  meView: 'posts',
  postMode: 'photo',
  caption: '',
  answer: '',
  shot: 0,
  promptIdx: 0,
  posted: false,
};

export default function LatelyApp({ theme = 'light' }) {
  const t = THEMES[theme];
  const [s, setS] = useState(INITIAL);
  const set = (u) => setS((prev) => ({ ...prev, ...(typeof u === 'function' ? u(prev) : u) }));
  const timer = useRef(null);

  // ── derived values ────────────────────────────────────────────────
  const likesLeft = Math.max(0, LIKES_CAP - s.used);
  const heightLabel = `${Math.floor(s.heightIn / 12)} ft ${s.heightIn % 12} in`;
  const photoCount = `${s.slots.filter(Boolean).length} of 6`;
  const ageLabel = `${s.ageMin} – ${s.ageMax}`;
  const distLabel = s.distance === 1 ? '1 mile' : `${s.distance} miles`;
  const prefsSummary = `${s.ageMin}–${s.ageMax} · ${s.distance} mi`;
  const answers = { a: s.editAnswers.a ?? DEFAULT_ANSWERS.a, b: s.editAnswers.b ?? DEFAULT_ANSWERS.b, c: s.editAnswers.c ?? DEFAULT_ANSWERS.c };

  // Premium-gated Discover filters.
  const PREMIUM_FILTERS = [
    { id: 'verified', label: 'Verified profiles' },
    { id: 'prompts', label: 'Has answered prompts' },
    { id: 'values', label: 'Shares my values' },
  ];
  const ageNarrowed = s.ageMin > 18 || s.ageMax < 75;
  const distNarrowed = s.distance < 100;
  const activeFilterCount =
    (ageNarrowed ? 1 : 0) +
    (distNarrowed ? 1 : 0) +
    ['kids', 'smoke', 'active', 'verified', 'prompts', 'values'].filter((c) => s.chips[c]).length;
  const discoverCount = (() => {
    let n = 148;
    for (let i = 0; i < activeFilterCount; i++) n = Math.round(n * 0.62);
    return `${n} people`;
  })();

  // ── handlers ──────────────────────────────────────────────────────
  const onTab = (tab) => set({ tab });

  const openPremium = (reason) => set({ premiumSheet: reason, discoverFilterOpen: false });

  const onLike = (id, e) => {
    if (e) e.stopPropagation();
    if (!s.premium && s.used >= LIKES_CAP) return openPremium('likes-cap');
    set((p) => ({ liked: { ...p.liked, [id]: true }, used: p.used + 1 }));
  };
  const onComment = (id, e) => {
    if (e) e.stopPropagation();
    set({ sheet: id, draft: '' });
  };
  const sendComment = () => {
    const id = s.sheet;
    if (!id) return;
    if (!s.premium && s.used >= LIKES_CAP) return set({ sheet: null, draft: '', premiumSheet: 'likes-cap' });
    set((p) => ({ liked: { ...p.liked, [id]: true }, sheet: null, draft: '', used: p.used + 1 }));
  };

  const openProfile = (p) => set({ profile: p });
  const closeProfile = () => set({ profile: null });

  const openChat = () => set({ chat: { view: 'list', id: null } });
  const closeChat = () => set({ chat: null });
  const openConvo = (id) => set((p) => ({ chat: { ...p.chat, view: 'convo', id } }));
  const backToList = () => set((p) => ({ chat: { ...p.chat, view: 'list', id: null } }));
  const sendMsg = () => {
    const text = (s.msgDraft || '').trim();
    const id = s.chat && s.chat.id;
    if (!text || !id) return;
    set((p) => ({ msgs: { ...p.msgs, [id]: [...(p.msgs[id] || []), { from: 'me', text }] }, msgDraft: '', typing: true }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const reply = id === 'ines' ? 'Seventy-five percent. It is a nightmare to shape.' : 'Ha — that is a much better opener than most.';
      set((p) => ({ typing: false, msgs: { ...p.msgs, [id]: [...(p.msgs[id] || []), { from: 'them', text: reply }] } }));
    }, 2200);
  };

  const askUnmatch = () => set({ chatAction: 'unmatch', alsoBlock: false });
  const askReport = () => set({ chatAction: 'report', alsoBlock: true, reportPick: null });
  const cancelChatAction = () => set({ chatAction: null });
  const confirmUnmatch = () => set({ chatAction: null, chat: null, chatResult: 'unmatched' });
  const confirmChatReport = () => {
    if (!s.reportPick) return;
    set({ chatAction: null, chat: null, chatResult: 'reported' });
  };

  const openBlocked = () => set({ blockedOpen: true, lastUnblocked: null });
  const unblock = (id) =>
    set((p) => {
      const gone = p.blocked.find((b) => b.id === id);
      return { blocked: p.blocked.filter((b) => b.id !== id), lastUnblocked: gone ? gone.name : null };
    });

  const openSafety = () => set({ safetyOpen: true, safetyView: 'root', reportPick: null });
  const safetyBack = () => set((p) => (p.safetyView === 'root' ? { safetyOpen: false } : { safetyView: 'root', reportPick: null }));

  const onStep = (field, d) =>
    set((p) => {
      if (field === 'ageMin') return { ageMin: Math.min(Math.max(18, p.ageMin + d), p.ageMax - 1) };
      return { ageMax: Math.max(Math.min(75, p.ageMax + d), p.ageMin + 1) };
    });
  const onValue = (group, key) =>
    set((p) => {
      const cur = p.values[group] || [];
      const next = cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key];
      return { values: { ...p.values, [group]: next } };
    });
  const resetPrefs = () => set({ seek: 'everyone', ageMin: 24, ageMax: 34, distance: 10, prefFlags: {}, values: {} });

  const onHeight = (d) => set((p) => ({ heightIn: Math.min(84, Math.max(54, p.heightIn + d)) }));
  const onAttr = (k) =>
    set((p) => ({ attrs: p.attrs.includes(k) ? p.attrs.filter((x) => x !== k) : [...p.attrs, k], saved: false }));
  const onSlot = (i) =>
    set((p) => {
      const next = [...p.slots];
      next[i] = !next[i];
      return { slots: next, saved: false };
    });

  const postAnother = () => set({ posted: false, caption: '', answer: '', shot: 0 });

  // ── small style helpers ───────────────────────────────────────────
  const monoLabel = { fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted };
  const screenHeader = { padding: '62px 20px 12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: `1px solid ${t.border}`, flexShrink: 0 };
  const overlayBase = { position: 'absolute', inset: 0, background: t.bg, display: 'flex', flexDirection: 'column' };
  const backBtn = { width: 44, height: 44, marginLeft: -12, border: 0, background: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
  const ghostBtn = { border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', fontFamily: FONT, color: t.text, cursor: 'pointer' };
  const primaryBtn = { border: 0, borderRadius: 10, background: t.accent, fontFamily: FONT, fontWeight: 500, color: t.accentFg, cursor: 'pointer' };
  const chipBtn = (on) => ({ flexShrink: 0, minHeight: 40, padding: '9px 14px', border: `1px solid ${pill(t, on).borderColor}`, borderRadius: 999, background: pill(t, on).background, fontFamily: FONT, fontSize: 14, color: t.text, cursor: 'pointer' });
  const rowBtn = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, border: 0, borderBottom: `1px solid ${t.border}`, background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' };
  const rowLabel = { fontFamily: FONT, fontSize: 16, color: t.text };
  const rowValueMono = { fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted };
  const sheetScrim = { position: 'absolute', inset: 0, background: t.scrim, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', zIndex: 40 };
  const sheetBody = { background: t.card, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: '12px 20px 34px', display: 'flex', flexDirection: 'column', gap: 16 };
  const grabber = { width: 36, height: 4, borderRadius: 999, background: t.border, margin: '0 auto 4px' };

  // ── the like/comment action row shared by feed posts ──────────────
  const actionRow = (post) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>{post.name}</span>
        <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{post.meta}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button onClick={(e) => onComment(post.id, e)} style={{ width: 44, height: 44, border: 0, background: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CommentIcon color={t.text} />
        </button>
        <button onClick={(e) => onLike(post.id, e)} style={{ width: 44, height: 44, border: 0, background: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <HeartIcon color={t.text} />
        </button>
      </div>
    </div>
  );

  const sentCard = (name) => (
    <div style={{ borderRadius: 12, background: t.accentBg, padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 15, color: t.text }}>Like sent to {name}</span>
      <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>sent</span>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // TAB: FEED
  // ══════════════════════════════════════════════════════════════════
  const renderFeed = () => (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px 20px 120px', display: 'flex', flexDirection: 'column', gap: 32 }}>
      {POSTS.map((post) => {
        if (s.liked[post.id]) return <div key={post.id}>{sentCard(post.name)}</div>;
        if (post.type === 'photo') {
          return (
            <article key={post.id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ aspectRatio: '4/5', borderRadius: 12, border: `1px solid ${t.border}`, background: t.photo, display: 'flex', alignItems: 'flex-end', padding: 14, boxSizing: 'border-box' }}>
                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>{post.photo}</span>
              </div>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: t.text, textWrap: 'pretty' }}>{post.caption}</p>
              {actionRow(post)}
            </article>
          );
        }
        return (
          <article
            key={post.id}
            onClick={() => openProfile({ name: post.name, age: post.age, distance: post.distance, label: post.label, answer: post.answer })}
            style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '32px 24px 24px', cursor: 'pointer' }}
          >
            <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>{post.label}</div>
            <p style={{ margin: '20px 0 32px', fontSize: 30, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.25, color: t.text, textWrap: 'pretty' }}>{post.answer}</p>
            {actionRow(post)}
          </article>
        );
      })}
      <div style={{ textAlign: 'center', fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>loading more</div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // TAB: DISCOVER
  // ══════════════════════════════════════════════════════════════════
  const fCheckbox = (on) => (
    <span style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, border: `1.5px solid ${on ? t.accent : t.border}`, background: on ? t.accent : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {on && <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke={t.accentFg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7.5l3 3 6-6.5" /></svg>}
    </span>
  );
  const fStep = (label, onClick) => (
    <button onClick={onClick} style={{ width: 40, height: 40, border: `1px solid ${t.border}`, borderRadius: 9, background: 'none', fontSize: 18, color: t.text, cursor: 'pointer' }}>{label}</button>
  );
  const fToggleRow = (id, label) => (
    <button key={id} onClick={() => set((p) => ({ chips: { ...p.chips, [id]: !p.chips[id] } }))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 52, padding: '0 16px', border: 0, borderTop: `1px solid ${t.border}`, background: 'none', cursor: 'pointer', textAlign: 'left' }}>
      <span style={{ fontFamily: FONT, fontSize: 16, color: t.text }}>{label}</span>
      {fCheckbox(!!s.chips[id])}
    </button>
  );
  const fPremiumRow = (id, label) => {
    const locked = !s.premium;
    return (
      <button key={id} onClick={() => (locked ? openPremium('filter') : set((p) => ({ chips: { ...p.chips, [id]: !p.chips[id] } })))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 52, padding: '0 16px', border: 0, borderTop: `1px solid ${t.border}`, background: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ fontFamily: FONT, fontSize: 16, color: locked ? t.muted : t.text }}>{label}</span>
        {locked ? (
          <svg width="15" height="16" viewBox="0 0 16 16" fill="none" stroke={t.muted} strokeWidth="1.5" strokeLinejoin="round"><rect x="3" y="7" width="10" height="7" rx="1.6" /><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" /></svg>
        ) : (
          fCheckbox(!!s.chips[id])
        )}
      </button>
    );
  };
  const BASIC_FILTERS = [
    { id: 'kids', label: 'Wants kids' },
    { id: 'smoke', label: 'Non-smoker' },
    { id: 'active', label: 'Active this week' },
  ];
  const renderDiscover = () => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
      {/* Filters trigger */}
      <div style={{ padding: '4px 20px 14px', flexShrink: 0, borderBottom: `1px solid ${t.border}`, position: 'relative', zIndex: 6 }}>
        <button
          onClick={() => set((p) => ({ discoverFilterOpen: !p.discoverFilterOpen }))}
          aria-expanded={s.discoverFilterOpen}
          style={{ width: '100%', minHeight: 44, padding: '0 14px', display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${s.discoverFilterOpen ? t.accent : t.border}`, borderRadius: 10, background: t.card, fontFamily: FONT, fontSize: 15, color: t.text, cursor: 'pointer' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={t.text} strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M4 8h8M6 12h4" /></svg>
          <span style={{ flex: 1, textAlign: 'left' }}>Filters</span>
          {activeFilterCount > 0 && (
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.02em', color: t.accentFg, background: t.accent, borderRadius: 999, minWidth: 20, height: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px' }}>{activeFilterCount}</span>
          )}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={t.muted} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ transform: s.discoverFilterOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s ease' }}><path d="M3 5l4 4 4-4" /></svg>
        </button>
      </div>

      {/* Filters dropdown */}
      {s.discoverFilterOpen && (
        <>
          <div onClick={() => set({ discoverFilterOpen: false })} style={{ position: 'absolute', inset: 0, zIndex: 5 }} />
          <div style={{ position: 'absolute', top: 62, left: 20, right: 20, zIndex: 7, background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, boxShadow: t.dark ? '0 14px 34px rgba(0,0,0,0.55)' : '0 14px 34px rgba(22,24,26,0.16)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 720 }}>
            <div style={{ overflow: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px' }}>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>Filters</span>
                {activeFilterCount > 0 && (
                  <button onClick={() => set({ chips: {}, ageMin: 18, ageMax: 75, distance: 100 })} style={{ border: 0, background: 'none', padding: 0, fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.accent, cursor: 'pointer' }}>Clear all</button>
                )}
              </div>

              {/* Age range — adjustable, minimum 18 */}
              <div style={{ padding: '2px 16px 12px', borderTop: `1px solid ${t.border}` }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '12px 0 6px' }}>
                  <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>Age range</span>
                  <span style={{ fontFamily: MONO, fontSize: 13, color: t.text }}>{s.ageMin}–{s.ageMax}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 46 }}>
                  <span style={{ fontSize: 15, color: t.muted }}>Youngest</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {fStep('−', () => onStep('ageMin', -1))}
                    <span style={{ minWidth: 34, textAlign: 'center', fontFamily: MONO, fontSize: 15, color: t.text }}>{s.ageMin}</span>
                    {fStep('+', () => onStep('ageMin', 1))}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 46 }}>
                  <span style={{ fontSize: 15, color: t.muted }}>Oldest</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {fStep('−', () => onStep('ageMax', -1))}
                    <span style={{ minWidth: 34, textAlign: 'center', fontFamily: MONO, fontSize: 15, color: t.text }}>{s.ageMax}</span>
                    {fStep('+', () => onStep('ageMax', 1))}
                  </div>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.04em', textTransform: 'uppercase', color: t.muted }}>Minimum age 18</span>
              </div>

              {/* Max distance */}
              <div style={{ padding: '12px 16px 16px', borderTop: `1px solid ${t.border}` }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 6 }}>
                  <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>Max distance</span>
                  <span style={{ fontFamily: MONO, fontSize: 13, color: t.text }}>{distLabel}</span>
                </div>
                <input type="range" min="1" max="100" step="1" value={s.distance} onChange={(e) => set({ distance: Number(e.target.value) })} style={{ width: '100%', accentColor: t.accent, height: 36 }} />
              </div>

              {BASIC_FILTERS.map((f) => fToggleRow(f.id, f.label))}

              {/* Premium-gated filters */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 8px', borderTop: `1px solid ${t.border}` }}>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>Premium filters</span>
                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.accent }}>{s.premium ? 'unlocked' : 'premium'}</span>
              </div>
              {PREMIUM_FILTERS.map((f) => fPremiumRow(f.id, f.label))}
            </div>
            <button onClick={() => set({ discoverFilterOpen: false })} style={{ width: '100%', minHeight: 50, border: 0, borderTop: `1px solid ${t.border}`, background: t.card, fontFamily: FONT, fontSize: 15, fontWeight: 500, color: t.accent, cursor: 'pointer', flexShrink: 0 }}>Show {discoverCount}</button>
          </div>
        </>
      )}

      <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px 120px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 14 }}>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Browse</span>
          <span style={rowValueMono}>{discoverCount}</span>
        </div>
        <div style={{ columns: 2, columnGap: 10 }}>
          {DISCOVER.map((c, i) =>
            c.type === 'photo' ? (
              <div key={i} style={{ breakInside: 'avoid', marginBottom: 10, borderRadius: 12, border: `1px solid ${t.border}`, background: t.photo, height: c.h, display: 'flex', alignItems: 'flex-end', padding: 12, boxSizing: 'border-box' }}>
                <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>
                  {c.name} <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 400, color: t.muted }}>{c.meta}</span>
                </span>
              </div>
            ) : (
              <div
                key={i}
                onClick={() => openProfile({ name: c.name, age: c.age, distance: c.distance, label: c.label, answer: c.answer })}
                style={{ breakInside: 'avoid', marginBottom: 10, borderRadius: 12, border: `1px solid ${t.border}`, background: t.card, padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 10, cursor: 'pointer' }}
              >
                <span style={{ fontFamily: MONO, fontSize: 9, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>{c.label}</span>
                <span style={{ fontSize: 17, fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.25, color: t.text }}>{c.answer}</span>
                <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>
                  {c.name} <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 400, color: t.muted }}>{c.meta}</span>
                </span>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // TAB: POST
  // ══════════════════════════════════════════════════════════════════
  const textarea = (extra) => ({ width: '100%', boxSizing: 'border-box', resize: 'none', border: `1px solid ${t.border}`, borderRadius: 10, padding: 14, fontFamily: FONT, fontSize: 16, lineHeight: 1.45, color: t.text, background: t.card, outline: 'none', ...extra });
  const modeBtn = (mode, label) => (
    <button onClick={() => set({ postMode: mode })} style={{ flex: 1, minHeight: 44, border: `1px solid ${pill(t, s.postMode === mode).borderColor}`, borderRadius: 10, background: pill(t, s.postMode === mode).background, fontFamily: FONT, fontSize: 15, fontWeight: 500, color: t.text, cursor: 'pointer' }}>
      {label}
    </button>
  );
  const renderPost = () => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {!s.posted ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '4px 20px 14px', display: 'flex', gap: 8, flexShrink: 0, borderBottom: `1px solid ${t.border}` }}>
            {modeBtn('photo', 'Photo')}
            {modeBtn('prompt', 'Prompt')}
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 140px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {s.postMode === 'photo' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ aspectRatio: '4/5', borderRadius: 12, border: `1px solid ${t.border}`, background: t.photo, display: 'flex', alignItems: 'flex-end', padding: 14, boxSizing: 'border-box' }}>
                  <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>{POST_SHOTS[s.shot]}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <span style={monoLabel}>Recents</span>
                    <span style={{ fontSize: 15, color: t.muted }}>Take a photo</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <button key={i} onClick={() => set({ shot: i })} style={{ flexShrink: 0, width: 76, height: 95, borderRadius: 8, border: `2px solid ${s.shot === i ? t.accent : 'transparent'}`, background: i % 2 ? t.photoAlt : t.photoSm, cursor: 'pointer', padding: 0 }} />
                    ))}
                  </div>
                </div>
                <textarea value={s.caption} onChange={(e) => set({ caption: e.target.value.slice(0, 200) })} placeholder="Say something about this" style={textarea({ minHeight: 84 })} />
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: -6 }}>
                  <span style={{ fontSize: 15, color: t.muted }}>Caption is optional</span>
                  {s.caption.length > 160 && <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{s.caption.length} / 200</span>}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <button onClick={() => set((p) => ({ promptIdx: (p.promptIdx + 1) % 4 }))} style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 60, padding: '14px 16px', border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', cursor: 'pointer' }}>
                  <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.text }}>{POST_QUESTIONS[s.promptIdx]}</span>
                  <span style={{ fontSize: 15, color: t.muted, flexShrink: 0 }}>Change</span>
                </button>
                <textarea value={s.answer} onChange={(e) => set({ answer: e.target.value.slice(0, 280) })} placeholder="Say something true" style={textarea({ minHeight: 120 })} />
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: -6 }}>
                  <span style={rowValueMono}>Preview</span>
                  {s.answer.length > 240 && <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{s.answer.length} / 280</span>}
                </div>
                <article style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '28px 22px 22px' }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>{POST_QUESTIONS[s.promptIdx]}</div>
                  <p style={{ margin: '18px 0 24px', fontSize: 26, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.25, color: s.answer ? t.text : t.previewPlaceholder, textWrap: 'pretty' }}>
                    {s.answer || 'Your answer shows up here, at the size everyone reads it.'}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>You</span>
                    <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>· 28</span>
                  </div>
                </article>
              </div>
            )}
          </div>
          <div style={{ position: 'absolute', bottom: 84, left: 0, right: 0, padding: '14px 20px', background: t.bg, borderTop: `1px solid ${t.border}` }}>
            <button onClick={() => set({ posted: true })} style={{ ...primaryBtn, width: '100%', height: 52, fontSize: 16 }}>
              {s.postMode === 'photo' ? 'Post photo' : 'Post answer'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '0 40px 120px', textAlign: 'center' }}>
          <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>{s.postMode === 'photo' ? 'Checking your photo' : 'Checking your answer'}</div>
          <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Posted</div>
          <div style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>It stays on your profile for good and runs in feeds for 14 days.</div>
          <button onClick={postAnother} style={{ ...ghostBtn, marginTop: 6, minHeight: 52, padding: '0 20px', fontSize: 16 }}>Post another</button>
        </div>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // TAB: LIKES YOU
  // ══════════════════════════════════════════════════════════════════
  const renderLikes = () => (
    <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px 120px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Likes you</span>
        <span style={rowValueMono}>{TOTAL_LIKES} likes</span>
      </div>

      {!s.inbox && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ borderRadius: 12, border: `1px solid ${t.border}`, background: t.card, padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>Liked with a comment</span>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ width: 72, height: 90, borderRadius: 8, border: `1px solid ${t.border}`, background: t.photoSm, flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 16, lineHeight: 1.35, color: t.text, textWrap: 'pretty' }}>Forty failures is dedication. What's the hydration?</span>
                <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>
                  Ines <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 400, color: t.muted }}>33 · 3 mi</span>
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => set({ inbox: 'passed' })} style={{ ...ghostBtn, flex: 1, height: 48, fontSize: 15 }}>Pass</button>
            <button onClick={() => set({ inbox: 'matched' })} style={{ ...primaryBtn, flex: 1, height: 48, fontSize: 15 }}>Match</button>
          </div>
        </div>
      )}

      {s.inbox === 'matched' && (
        <div style={{ borderRadius: 12, background: t.accentBg, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>Matched</span>
          <span style={{ fontSize: 16, lineHeight: 1.45, color: t.text, textWrap: 'pretty' }}>You and Ines can talk now. Your chat is in the header.</span>
        </div>
      )}
      {s.inbox && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '4px 0' }}>
          <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>That's everyone your free account can see today.</span>
        </div>
      )}

      {s.premium ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[t.blurA, t.blurB, t.blurB, t.blurA].map((bg, i) => (
              <div key={i} style={{ aspectRatio: '4/5', borderRadius: 10, border: `1px solid ${t.border}`, background: bg, display: 'flex', alignItems: 'flex-end', padding: 12, boxSizing: 'border-box' }}>
                <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>
                  {['Rowan', 'Priya', 'Sasha', 'Noor'][i]} <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 400, color: t.muted }}>{['30 · 2 mi', '29 · 1 mi', '27 · 5 mi', '31 · 3 mi'][i]}</span>
                </span>
              </div>
            ))}
          </div>
          <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.accent }}>Premium · everyone who likes you is visible</span>
        </>
      ) : (
        <>
          <div style={{ position: 'relative', borderRadius: 12, border: `1px solid ${t.border}`, overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: 12 }}>
              {[t.blurA, t.blurB, t.blurB, t.blurA].map((bg, i) => (
                <div key={i} style={{ aspectRatio: '4/5', borderRadius: 8, background: bg, filter: 'blur(20px)' }} />
              ))}
            </div>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: MONO, fontSize: 14, letterSpacing: '0.04em', color: t.text }}>+ {Math.max(TOTAL_LIKES - 1, 0)} more</span>
            </div>
          </div>
          <button onClick={() => openPremium('see-likers')} style={{ ...primaryBtn, height: 52, fontSize: 16 }}>See everyone who likes you</button>
        </>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // TAB: PROFILE (me)
  // ══════════════════════════════════════════════════════════════════
  const renderMe = () => (
    <div style={{ flex: 1, overflow: 'auto', paddingBottom: 120 }}>
      <div style={{ padding: '20px 20px 18px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div style={{ width: 76, height: 76, borderRadius: 999, border: `1px solid ${t.border}`, background: t.avatar, flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Alex</span>
              <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>28</span>
              <CheckIcon color={t.check} />
            </div>
            <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>Verified · 9 posts · 3 prompts</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => set({ editOpen: true, saved: false })} style={{ ...ghostBtn, flex: 1, minHeight: 44, fontSize: 15 }}>Edit profile</button>
          <button onClick={() => set({ previewOpen: true, previewAs: 'profile' })} style={{ ...ghostBtn, flex: 1, minHeight: 44, fontSize: 15 }}>Preview as others</button>
        </div>
      </div>

      <div style={{ padding: '0 20px 14px', display: 'flex', gap: 8 }}>
        {['posts', 'prompts'].map((v) => (
          <button key={v} onClick={() => set({ meView: v })} style={{ minHeight: 40, padding: '9px 14px', border: `1px solid ${pill(t, s.meView === v).borderColor}`, borderRadius: 999, background: pill(t, s.meView === v).background, fontFamily: FONT, fontSize: 14, color: t.text, cursor: 'pointer', textTransform: 'capitalize' }}>
            {v}
          </button>
        ))}
      </div>

      {s.meView === 'posts' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
          {ME_GRID.map((n, i) => (
            <div key={i} style={{ aspectRatio: '1', background: t.photo, display: 'flex', alignItems: 'flex-end', padding: 8, boxSizing: 'border-box' }}>
              <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: '0.04em', color: t.muted }}>{n} ♡</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: "A skill I'm currently bad at", text: answers.a, likes: '6 likes · edit' },
            { label: 'Ask me about', text: answers.b, likes: '12 likes · edit' },
            { label: 'Give me a recommendation for', text: answers.c, likes: '3 likes · edit' },
          ].map((p, i) => (
            <article key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '20px 18px' }}>
              <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>{p.label}</div>
              <p style={{ margin: '14px 0 12px', fontSize: 22, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.25, color: t.text, textWrap: 'pretty' }}>{p.text}</p>
              <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>{p.likes}</span>
            </article>
          ))}
        </div>
      )}

      <div style={{ padding: '24px 20px 0', display: 'flex', flexDirection: 'column' }}>
        <button onClick={() => set({ prefsOpen: true })} style={{ ...rowBtn }}>
          <span style={rowLabel}>Preferences and filters</span>
          <span style={rowValueMono}>{prefsSummary}</span>
        </button>
        <button onClick={() => set({ accountOpen: true })} style={{ ...rowBtn }}>
          <span style={rowLabel}>Account and subscription</span>
          <span style={rowValueMono}>{s.premium ? 'premium' : 'free'}</span>
        </button>
        <button onClick={openSafety} style={{ ...rowBtn }}>
          <span style={rowLabel}>Safety center</span>
          <span style={{ fontSize: 16, color: t.muted }}>›</span>
        </button>
        <button onClick={openBlocked} style={{ ...rowBtn, borderBottom: 0 }}>
          <span style={rowLabel}>Blocked users</span>
          <span style={{ fontFamily: MONO, fontSize: 13, color: t.muted }}>{s.blocked.length}</span>
        </button>
      </div>
    </div>
  );

  // ── bottom nav ────────────────────────────────────────────────────
  const navTint = (tab) => (s.tab === tab ? t.text : t.muted);
  const nav = (
    <nav style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '8px 12px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: t.bg, borderTop: `1px solid ${t.border}` }}>
      <button onClick={() => onTab('Feed')} style={{ width: 56, height: 44, border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <FeedIcon color={navTint('Feed')} />
      </button>
      <button onClick={() => onTab('Discover')} style={{ width: 56, height: 44, border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SearchIcon color={navTint('Discover')} />
      </button>
      <button onClick={() => onTab('Post')} style={{ width: 56, height: 44, border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <PlusIcon color={navTint('Post')} />
      </button>
      <button onClick={() => onTab('Likes')} style={{ width: 56, height: 44, border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <HeartIcon color={navTint('Likes')} size={24} />
        <div style={{ position: 'absolute', top: 6, right: 12, width: 7, height: 7, borderRadius: 999, background: t.accent }} />
      </button>
      <button onClick={() => onTab('Profile')} style={{ width: 56, height: 44, border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 26, height: 26, borderRadius: 999, border: `2px solid ${s.tab === 'Profile' ? t.text : t.border}`, background: t.avatarSm }} />
      </button>
    </nav>
  );

  // ── overlays are declared in a separate module section below ──────
  return (
    <div style={{ height: '100%', position: 'relative', background: t.bg, display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: FONT }}>
      {/* header */}
      <header style={{ padding: '62px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: t.bg, borderBottom: `1px solid ${t.border}`, flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Lately</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
            <span style={{ fontFamily: MONO, fontSize: s.premium ? 14 : 12, letterSpacing: '0.02em', color: t.text }}>{s.premium ? '∞' : likesLeft}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>likes left</span>
          </div>
          <button onClick={openChat} style={{ position: 'relative', width: 44, height: 44, border: 0, background: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: -10 }}>
            <ChatIcon color={t.text} />
            {CHAT_UNREAD && <div style={{ position: 'absolute', top: 10, right: 10, width: 7, height: 7, borderRadius: 999, background: t.accent }} />}
          </button>
        </div>
      </header>

      {s.tab === 'Feed' && renderFeed()}
      {s.tab === 'Discover' && renderDiscover()}
      {s.tab === 'Post' && renderPost()}
      {s.tab === 'Likes' && renderLikes()}
      {s.tab === 'Profile' && renderMe()}

      {nav}

      <Overlays
        t={t}
        s={s}
        set={set}
        helpers={{ monoLabel, screenHeader, overlayBase, backBtn, ghostBtn, primaryBtn, chipBtn, rowBtn, rowLabel, rowValueMono, sheetScrim, sheetBody, grabber, textarea, heightLabel, photoCount, ageLabel, distLabel, answers }}
        actions={{ openConvo, closeChat, backToList, sendMsg, askUnmatch, askReport, cancelChatAction, confirmUnmatch, confirmChatReport, unblock, safetyBack, onStep, onValue, resetPrefs, onHeight, onAttr, onSlot, sendComment, closeProfile }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// Overlays — sub-screens & sheets layered over the tab content.
// Kept as a plain function (called, not mounted) so controlled inputs
// inside it don't remount on each keystroke.
// ════════════════════════════════════════════════════════════════════
function Overlays({ t, s, set, helpers, actions }) {
  const { monoLabel, screenHeader, overlayBase, backBtn, ghostBtn, primaryBtn, rowBtn, rowLabel, rowValueMono, sheetScrim, sheetBody, grabber, textarea, heightLabel, photoCount, ageLabel, distLabel, answers } = helpers;
  const { openConvo, closeChat, backToList, sendMsg, askUnmatch, askReport, cancelChatAction, confirmUnmatch, confirmChatReport, unblock, safetyBack, onStep, onValue, resetPrefs, onHeight, onAttr, onSlot, sendComment, closeProfile } = actions;

  const smallGhost = { minHeight: 44, padding: '0 14px', border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', fontFamily: FONT, fontSize: 15, color: t.text, cursor: 'pointer' };
  const catList = REPORT_CATS.map((c) => ({ key: c, on: s.reportPick === c }));
  const reportActive = !!s.reportPick;

  // ── comment sheet ────────────────────────────────────────────────
  const commentSheet = s.sheet && (() => {
    const post = POSTS.find((p) => p.id === s.sheet);
    return (
      <div style={sheetScrim}>
        <div onClick={() => set({ sheet: null })} style={{ flex: 1 }} />
        <div style={{ ...sheetBody, gap: 0 }}>
          <div style={{ ...grabber, marginBottom: 20 }} />
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', paddingBottom: 20, borderBottom: `1px solid ${t.border}` }}>
            <div style={{ width: 44, height: 55, borderRadius: 8, border: `1px solid ${t.border}`, background: t.photoSm, flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>{post?.name}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>{post?.kind}</span>
            </div>
          </div>
          <textarea value={s.draft} onChange={(e) => set({ draft: e.target.value.slice(0, 280) })} placeholder="Say something about this photo" style={textarea({ margin: '20px 0 0', minHeight: 92, fontFamily: FONT })} />
          <div style={{ minHeight: 20, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            {s.draft.length > 240 && <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{s.draft.length} / 280</span>}
          </div>
          <button onClick={sendComment} style={{ ...primaryBtn, marginTop: 12, width: '100%', height: 52, fontSize: 16 }}>Send like</button>
        </div>
      </div>
    );
  })();

  // ── Premium sheet (subscription upsell) ──────────────────────────
  // One sheet, several entry points: the daily like cap, a locked Discover
  // filter, and "See everyone who likes you". Choosing a plan and tapping
  // Start Premium flips the account to premium and unlocks the gated features.
  const PREMIUM_PLANS = [
    { id: 'year', title: '12 months', sub: '$8.33 / mo · best value', price: '$99.99', perMo: '$8.33' },
    { id: 'quarter', title: '3 months', sub: '$16.66 / mo', price: '$49.99', perMo: '$16.66' },
    { id: 'month', title: '1 month', sub: 'Cancel anytime', price: '$19.99', perMo: '$19.99' },
  ];
  const PREMIUM_BENEFITS = [
    'Unlimited likes, every day',
    'See everyone who likes you',
    'Advanced filters in Discover',
    'Rewind your last pass',
    'Priority in the people you like',
  ];
  const premiumCopy = {
    'likes-cap': { eyebrow: '0 likes left', title: `That's your ${LIKES_CAP} for today`, sub: `Your ${LIKES_CAP} likes come back at midnight — or go Premium and stop counting.` },
    'see-likers': { eyebrow: `${TOTAL_LIKES} people like you`, title: 'See everyone who likes you', sub: 'Skip the guessing. Open your likes and match with them instantly.' },
    filter: { eyebrow: 'Premium filter', title: 'Narrow it down with Premium', sub: 'Advanced filters show you exactly the people you want to meet.' },
  };
  const premiumSheet = s.premiumSheet && (() => {
    const c = premiumCopy[s.premiumSheet] || { eyebrow: 'Lately Premium', title: 'Go Premium', sub: 'More likes, more control.' };
    const perMo = (PREMIUM_PLANS.find((p) => p.id === s.plan) || PREMIUM_PLANS[0]).perMo;
    return (
      <div style={sheetScrim}>
        <div onClick={() => set({ premiumSheet: null })} style={{ flex: 1 }} />
        <div style={{ ...sheetBody, gap: 16, maxHeight: '90%', overflow: 'auto' }}>
          <div style={grabber} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>{c.eyebrow}</span>
            <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.25, color: t.text, textWrap: 'pretty' }}>{c.title}</span>
            <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>{c.sub}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PREMIUM_BENEFITS.map((line, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, color: t.accent }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{ fontSize: 16, color: t.text }}>{line}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PREMIUM_PLANS.map((p) => {
              const on = s.plan === p.id;
              return (
                <button key={p.id} onClick={() => set({ plan: p.id })} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 62, padding: '12px 16px', border: `1px solid ${pill(t, on).borderColor}`, borderRadius: 10, background: pill(t, on).background, cursor: 'pointer', textAlign: 'left' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <span style={{ fontFamily: FONT, fontSize: 16, fontWeight: 500, color: t.text }}>{p.title}</span>
                    <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>{p.sub}</span>
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 14, color: t.text }}>{p.price}</span>
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={() => set({ premium: true, premiumSheet: null })} style={{ ...primaryBtn, height: 52, fontSize: 16 }}>Start Premium · {perMo} / mo</button>
            <button onClick={() => set({ premiumSheet: null })} style={{ ...ghostBtn, height: 52, fontSize: 16 }}>Not now</button>
          </div>
          <span style={{ fontSize: 13, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Billed to your Apple ID. Renews unless cancelled at least 24 hours before the period ends.</span>
        </div>
      </div>
    );
  })();

  // ── chat result banner (Feed only) ───────────────────────────────
  const chatResult = s.chatResult && s.tab === 'Feed' && (
    <div style={{ position: 'absolute', left: 20, right: 20, bottom: 100, borderRadius: 12, background: t.card, border: `1px solid ${t.border}`, padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ flex: 1, fontSize: 15, lineHeight: 1.4, color: t.text, textWrap: 'pretty' }}>
        {s.chatResult === 'unmatched' ? 'Unmatched. The chat is gone for both of you.' : 'Report sent. A person reviews it, usually within a day.'}
      </span>
      <button onClick={() => set({ chatResult: null })} style={{ minHeight: 44, padding: '0 10px', border: 0, background: 'none', fontFamily: MONO, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent, cursor: 'pointer' }}>ok</button>
    </div>
  );

  // ── safety center ────────────────────────────────────────────────
  const safety = s.safetyOpen && (
    <div style={overlayBase}>
      <header style={screenHeader}>
        <button onClick={safetyBack} style={backBtn}><BackIcon color={t.text} /></button>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>
          {s.safetyView === 'root' ? 'Safety center' : s.safetyView === 'report' ? 'Report a concern' : 'Report sent'}
        </span>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {s.safetyView === 'root' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.25, color: t.text, textWrap: 'pretty' }}>Staying safe on dates</span>
              <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Meet in public the first few times. Tell someone where you're going. Arrange your own transport there and back.</span>
              <span style={{ fontSize: 15, color: t.accent }}>Read the full guide</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ ...monoLabel, paddingBottom: 6 }}>Guides</span>
              {['Spotting a scam or catfish', 'Sharing personal information', 'What happens when you report'].map((g, i, arr) => (
                <div key={g} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottom: i < arr.length - 1 ? `1px solid ${t.border}` : 0 }}>
                  <span style={{ fontSize: 16, color: t.text }}>{g}</span>
                  <span style={{ fontSize: 16, color: t.muted }}>›</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ ...monoLabel, paddingBottom: 6 }}>Your controls</span>
              <button onClick={() => set((p) => ({ hideContacts: !p.hideContacts }))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 64, border: 0, borderBottom: `1px solid ${t.border}`, background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={rowLabel}>Hide from my contacts</span>
                  <span style={{ fontSize: 14, lineHeight: 1.4, color: t.muted }}>Anyone in your phone's contacts won't see you.</span>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: stateColor(t, s.hideContacts) }}>{s.hideContacts ? 'on' : 'off'}</span>
              </button>
              <button onClick={() => set({ blockedOpen: true, lastUnblocked: null })} style={rowBtn}>
                <span style={rowLabel}>Blocked users</span>
                <span style={{ fontFamily: MONO, fontSize: 13, color: t.muted }}>{s.blocked.length}</span>
              </button>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 }}>
                <span style={{ fontSize: 16, color: t.text }}>Who can see my profile</span>
                <span style={{ fontSize: 16, color: t.muted }}>›</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4, borderTop: `1px solid ${t.border}` }}>
              <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>A person reviews every report, usually within a day. If you're in immediate danger, call your local emergency number first.</span>
              <button onClick={() => set({ safetyView: 'report', reportPick: null })} style={{ alignSelf: 'flex-start', minHeight: 48, padding: '0 18px', border: `1px solid ${t.accent}`, borderRadius: 10, background: 'none', fontFamily: FONT, fontSize: 16, color: t.accent, cursor: 'pointer' }}>Report a concern</button>
            </div>
          </div>
        )}
        {s.safetyView === 'report' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>What happened? Pick the closest category.</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {catList.map((c) => (
                <button key={c.key} onClick={() => set({ reportPick: c.key })} style={{ textAlign: 'left', minHeight: 56, padding: '15px 16px', border: `1px solid ${pill(t, c.on).borderColor}`, borderRadius: 10, background: pill(t, c.on).background, fontFamily: FONT, fontSize: 16, color: t.text, cursor: 'pointer' }}>
                  {c.key}
                </button>
              ))}
            </div>
            <button onClick={() => { if (s.reportPick) set({ safetyView: 'sent' }); }} disabled={!reportActive} style={{ height: 52, border: `1px solid ${ctaFill(t, reportActive).borderColor}`, borderRadius: 10, background: ctaFill(t, reportActive).background, fontFamily: FONT, fontSize: 16, fontWeight: 500, color: ctaFill(t, reportActive).color, cursor: 'pointer' }}>Send report</button>
            <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>We attach the recent messages and posts involved so the reviewer has context.</span>
          </div>
        )}
        {s.safetyView === 'sent' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 20 }}>
            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>Received</span>
            <span style={{ fontSize: 16, lineHeight: 1.45, color: t.text, textWrap: 'pretty' }}>Thanks for telling us. Someone on our team reviews every report, usually within a day.</span>
            <button onClick={safetyBack} style={{ ...smallGhost, alignSelf: 'flex-start', minHeight: 48, padding: '0 18px', fontSize: 16 }}>Back to safety center</button>
          </div>
        )}
      </div>
    </div>
  );

  // ── preferences ──────────────────────────────────────────────────
  const seekBtn = (k, label) => (
    <button key={k} onClick={() => set({ seek: k })} style={{ flex: 1, minHeight: 44, border: `1px solid ${pill(t, s.seek === k).borderColor}`, borderRadius: 10, background: pill(t, s.seek === k).background, fontFamily: FONT, fontSize: 15, color: t.text, cursor: 'pointer' }}>{label}</button>
  );
  const stepper = (value, dec, inc) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <button onClick={dec} style={{ width: 44, height: 44, border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', fontSize: 18, color: t.text, cursor: 'pointer' }}>−</button>
      <span style={{ minWidth: 40, textAlign: 'center', fontFamily: MONO, fontSize: 15, color: t.text }}>{value}</span>
      <button onClick={inc} style={{ width: 44, height: 44, border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', fontSize: 18, color: t.text, cursor: 'pointer' }}>+</button>
    </div>
  );
  const valueGroup = (title, group) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={{ fontSize: 16, color: t.text }}>{title}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {VALUE_GROUPS[group].map((label) => {
          const on = (s.values[group] || []).includes(label);
          return (
            <button key={label} onClick={() => onValue(group, label)} style={{ minHeight: 40, padding: '9px 13px', border: `1px solid ${pill(t, on).borderColor}`, borderRadius: 999, background: pill(t, on).background, fontFamily: FONT, fontSize: 14, color: t.text, cursor: 'pointer' }}>{label}</button>
          );
        })}
      </div>
    </div>
  );
  const prefs = s.prefsOpen && (
    <div style={overlayBase}>
      <header style={screenHeader}>
        <button onClick={() => set({ prefsOpen: false })} style={backBtn}><BackIcon color={t.text} /></button>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Preferences</span>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 40px', display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={monoLabel}>Show me</span>
          <div style={{ display: 'flex', gap: 8 }}>{seekBtn('women', 'Women')}{seekBtn('men', 'Men')}{seekBtn('everyone', 'Everyone')}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={monoLabel}>Age range</span>
            <span style={{ fontFamily: MONO, fontSize: 13, color: t.text }}>{ageLabel}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ fontSize: 15, color: t.muted }}>Youngest</span>
            {stepper(s.ageMin, () => onStep('ageMin', -1), () => onStep('ageMin', 1))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ fontSize: 15, color: t.muted }}>Oldest</span>
            {stepper(s.ageMax, () => onStep('ageMax', -1), () => onStep('ageMax', 1))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={monoLabel}>Maximum distance</span>
            <span style={{ fontFamily: MONO, fontSize: 13, color: t.text }}>{distLabel}</span>
          </div>
          <input type="range" min="1" max="100" step="1" value={s.distance} onChange={(e) => set({ distance: Number(e.target.value) })} style={{ width: '100%', accentColor: t.accent, height: 44 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ ...monoLabel, paddingBottom: 6 }}>Only show me</span>
          {[['verified', 'Verified profiles'], ['active', 'Active this week'], ['kids', 'Wants kids'], ['smoke', 'Non-smokers']].map(([k, label], i, arr) => {
            const on = !!s.prefFlags[k];
            return (
              <button key={k} onClick={() => set((p) => ({ prefFlags: { ...p.prefFlags, [k]: !p.prefFlags[k] } }))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, border: 0, borderBottom: i < arr.length - 1 ? `1px solid ${t.border}` : 0, background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                <span style={rowLabel}>{label}</span>
                <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: stateColor(t, on) }}>{on ? 'on' : 'off'}</span>
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={monoLabel}>Values</span>
            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.accent }}>premium</span>
          </div>
          {valueGroup('Religion', 'religion')}
          {valueGroup('Political values', 'politics')}
          {valueGroup('Looking for', 'intent')}
          {valueGroup('Family plans', 'family')}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px', border: `1px solid ${t.border}`, borderRadius: 10 }}>
            <span style={monoLabel}>Ethnicity</span>
            <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>People can share their ethnicity on their profile, but it isn't a filter. See §6 of the PRD.</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4, borderTop: `1px solid ${t.border}` }}>
          <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Filters narrow who you see. They don't hide you from anyone.</span>
          <button onClick={resetPrefs} style={{ ...smallGhost, alignSelf: 'flex-start' }}>Reset to default</button>
        </div>
      </div>
    </div>
  );

  // ── account ──────────────────────────────────────────────────────
  const planRow = (plan, title, sub, price) => {
    const on = s.plan === plan;
    return (
      <button onClick={() => set({ plan })} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 68, padding: 16, border: `1px solid ${pill(t, on).borderColor}`, borderRadius: 10, background: pill(t, on).background, cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontFamily: FONT, fontSize: 16, fontWeight: 500, color: t.text }}>{title}</span>
          <span style={{ ...rowValueMono }}>{sub}</span>
        </div>
        <span style={{ fontFamily: MONO, fontSize: 14, color: t.text }}>{price}</span>
      </button>
    );
  };
  const account = s.accountOpen && (
    <div style={overlayBase}>
      <header style={screenHeader}>
        <button onClick={() => set({ accountOpen: false })} style={backBtn}><BackIcon color={t.text} /></button>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Account</span>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Lately Premium</span>
            <span style={rowValueMono}>{s.premium ? 'premium' : 'free'} plan</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Unlimited likes, instead of 12 a day', 'See everyone who likes you', 'Advanced filters in Discover', 'Rewind your last pass'].map((line, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, color: t.accent }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{ fontSize: 16, lineHeight: 1.45, color: t.text }}>{line}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {planRow('year', '12 months', '$8.33 / mo · best value', '$99.99')}
          {planRow('quarter', '3 months', '$16.66 / mo', '$49.99')}
          {planRow('month', '1 month', 'Cancel anytime', '$19.99')}
          <button onClick={() => set((p) => ({ premium: !p.premium }))} style={{ ...primaryBtn, marginTop: 4, height: 52, fontSize: 16 }}>{s.premium ? 'Cancel subscription' : 'Start Premium'}</button>
          <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Billed to your Apple ID. Renews unless cancelled at least 24 hours before the period ends.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: 16, color: t.text }}>Phone number</span><span style={{ fontFamily: MONO, fontSize: 13, color: t.muted }}>··· ··· 4417</span></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: 16, color: t.text }}>Photo verification</span><span style={rowValueMono}>verified</span></div>
          <button onClick={() => set((p) => ({ paused: !p.paused }))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, border: 0, borderBottom: `1px solid ${t.border}`, background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={rowLabel}>Pause my profile</span>
              <span style={{ fontSize: 14, color: t.muted }}>Hides your posts. Your chats stay.</span>
            </div>
            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: stateColor(t, s.paused) }}>{s.paused ? 'paused' : 'live'}</span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: 16, color: t.text }}>Restore purchases</span><span style={{ fontSize: 16, color: t.muted }}>›</span></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 }}><span style={{ fontSize: 16, color: t.text }}>Sign out</span><span style={{ fontSize: 16, color: t.muted }}>›</span></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4, borderTop: `1px solid ${t.border}` }}>
          <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Delete your account? This removes your profile, photos, and messages permanently.</span>
          <button style={{ alignSelf: 'flex-start', minHeight: 44, padding: '0 16px', border: `1px solid ${t.accent}`, borderRadius: 10, background: 'none', fontFamily: FONT, fontSize: 15, color: t.accent, cursor: 'pointer' }}>Delete account</button>
        </div>
      </div>
    </div>
  );

  // ── preview as others ────────────────────────────────────────────
  const previewFeedAvatar = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: t.text }}>
      <CommentIcon color={t.text} />
      <HeartIcon color={t.text} />
    </div>
  );
  const preview = s.previewOpen && (
    <div style={overlayBase}>
      <header style={{ padding: '62px 20px 12px', display: 'flex', flexDirection: 'column', gap: 12, borderBottom: `1px solid ${t.border}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>Preview · nobody is seeing this</span>
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>How you look to others</span>
          </div>
          <button onClick={() => set({ previewOpen: false })} style={{ ...smallGhost, marginRight: -4 }}>Done</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[['profile', 'Profile'], ['feed', 'In the feed']].map(([k, label]) => {
            const on = s.previewAs === k;
            return <button key={k} onClick={() => set({ previewAs: k })} style={{ flex: 1, minHeight: 44, border: `1px solid ${pill(t, on).borderColor}`, borderRadius: 10, background: pill(t, on).background, fontFamily: FONT, fontSize: 15, color: t.text, cursor: 'pointer' }}>{label}</button>;
          })}
        </div>
      </header>
      <div style={{ flex: 1, overflow: 'auto', paddingBottom: 40 }}>
        {s.previewAs === 'profile' ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 20px 18px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ width: 76, height: 76, borderRadius: 999, border: `1px solid ${t.border}`, background: t.avatar, flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Alex</span>
                    <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>28</span>
                    <CheckIcon color={t.check} />
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>{heightLabel} · active today</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {s.attrs.map((a) => <span key={a} style={{ border: `1px solid ${t.border}`, borderRadius: 10, padding: '7px 11px', fontSize: 13, color: t.text }}>{a}</span>)}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
              {s.slots.filter(Boolean).map((_, i) => <div key={i} style={{ aspectRatio: '1', background: t.photo }} />)}
            </div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[["A skill I'm currently bad at", answers.a], ['Ask me about', answers.b], ['Give me a recommendation for', answers.c]].map(([label, text]) => (
                <article key={label} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '20px 18px' }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>{label}</div>
                  <p style={{ margin: '14px 0 0', fontSize: 22, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.25, color: t.text, textWrap: 'pretty' }}>{text}</p>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 32 }}>
            <article style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ aspectRatio: '4/5', borderRadius: 12, border: `1px solid ${t.border}`, background: t.photo, display: 'flex', alignItems: 'flex-end', padding: 14, boxSizing: 'border-box' }}>
                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>photo · your most recent post</span>
              </div>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: t.text, textWrap: 'pretty' }}>Finally got the crumb right.</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>Alex</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>· 28 · 2 mi</span>
                </div>
                {previewFeedAvatar}
              </div>
            </article>
            <article style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '32px 24px 24px' }}>
              <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>Ask me about</div>
              <p style={{ margin: '20px 0 32px', fontSize: 30, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.25, color: t.text, textWrap: 'pretty' }}>{answers.b}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>Alex</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.02em', color: t.muted }}>· 28 · 2 mi</span>
                </div>
                {previewFeedAvatar}
              </div>
            </article>
            <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Distance is shown from whoever is looking. Nobody sees your exact location.</span>
          </div>
        )}
      </div>
    </div>
  );

  // ── edit profile ─────────────────────────────────────────────────
  const editSlots = s.slots.map((filled, i) => ({
    i,
    label: filled ? 'remove' : 'add photo',
    bg: filled ? t.photoSm : 'transparent',
    bd: filled ? t.border : (t.dark ? '#3A3D38' : '#C9CCC6'),
  }));
  const promptEditor = (key, label) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={monoLabel}>{label}</span>
      <textarea value={answers[key]} onChange={(e) => set((p) => ({ editAnswers: { ...p.editAnswers, [key]: e.target.value.slice(0, 280) }, saved: false }))} style={textarea({ minHeight: 84 })} />
    </div>
  );
  const edit = s.editOpen && (
    <div style={overlayBase}>
      <header style={{ padding: '62px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottom: `1px solid ${t.border}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => set({ editOpen: false })} style={backBtn}><BackIcon color={t.text} /></button>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Edit profile</span>
        </div>
        <button onClick={() => set({ saved: true })} style={{ ...primaryBtn, minHeight: 44, padding: '0 16px', fontSize: 15, marginRight: -4 }}>Save</button>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 40px', display: 'flex', flexDirection: 'column', gap: 26 }}>
        {s.saved && (
          <div style={{ borderRadius: 10, background: t.accentBg, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 15, color: t.text }}>Changes saved</span>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>live</span>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={monoLabel}>Photos</span>
            <span style={{ fontFamily: MONO, fontSize: 12, color: t.muted }}>{photoCount}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {editSlots.map((slot) => (
              <button key={slot.i} onClick={() => onSlot(slot.i)} style={{ aspectRatio: '4/5', borderRadius: 10, border: `1px dashed ${slot.bd}`, background: slot.bg, display: 'flex', alignItems: 'flex-end', padding: 8, cursor: 'pointer' }}>
                <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>{slot.label}</span>
              </button>
            ))}
          </div>
          <span style={{ fontSize: 15, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Three photos minimum. New photos are checked before they go live.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ ...monoLabel, paddingBottom: 6 }}>About you</span>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottom: `1px solid ${t.border}` }}><span style={{ fontSize: 16, color: t.text }}>First name</span><span style={{ fontFamily: MONO, fontSize: 13, color: t.muted }}>Alex</span></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottom: `1px solid ${t.border}` }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 16, color: t.text }}>Age</span><span style={{ fontSize: 14, color: t.muted }}>From your date of birth</span></div>
            <span style={{ fontFamily: MONO, fontSize: 13, color: t.muted }}>28</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 64 }}>
            <span style={{ fontSize: 16, color: t.text }}>Height</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => onHeight(-1)} style={{ width: 44, height: 44, border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', fontSize: 18, color: t.text, cursor: 'pointer' }}>−</button>
              <span style={{ minWidth: 78, textAlign: 'center', fontFamily: MONO, fontSize: 14, color: t.text }}>{heightLabel}</span>
              <button onClick={() => onHeight(1)} style={{ width: 44, height: 44, border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', fontSize: 18, color: t.text, cursor: 'pointer' }}>+</button>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={monoLabel}>Attributes</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {EDIT_ATTRS.map((a) => {
              const on = s.attrs.includes(a);
              return <button key={a} onClick={() => onAttr(a)} style={{ minHeight: 40, padding: '9px 13px', border: `1px solid ${pill(t, on).borderColor}`, borderRadius: 999, background: pill(t, on).background, fontFamily: FONT, fontSize: 14, color: t.text, cursor: 'pointer' }}>{a}</button>;
            })}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={monoLabel}>Your prompts</span>
          {promptEditor('a', "A skill I'm currently bad at")}
          {promptEditor('b', 'Ask me about')}
          {promptEditor('c', 'Give me a recommendation for')}
          <span style={{ fontSize: 15, color: t.muted }}>Swap a prompt</span>
        </div>
      </div>
    </div>
  );

  // ── blocked ──────────────────────────────────────────────────────
  const blocked = s.blockedOpen && (
    <div style={overlayBase}>
      <header style={screenHeader}>
        <button onClick={() => set({ blockedOpen: false })} style={backBtn}><BackIcon color={t.text} /></button>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Blocked</span>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 40px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Blocking goes both ways. You and they disappear from each other's feed, Discover, and inbox, with no trace on either side.</span>
        {s.blocked.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {s.blocked.map((b) => (
              <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 76, padding: '12px 0', borderBottom: `1px solid ${t.border}` }}>
                <div style={{ width: 48, height: 48, borderRadius: 999, border: `1px solid ${t.border}`, background: t.avatarSm, flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 16, fontWeight: 500, letterSpacing: '-0.01em', color: t.text }}>{b.name}</span>
                  <span style={rowValueMono}>{b.when}</span>
                </div>
                <button onClick={() => unblock(b.id)} style={smallGhost}>Unblock</button>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '20px 0' }}>
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Nobody blocked</span>
            <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>You can block someone from their profile or from a chat.</span>
          </div>
        )}
        {s.lastUnblocked && (
          <div style={{ borderRadius: 10, background: t.accentBg, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent }}>Unblocked</span>
            <span style={{ fontSize: 15, lineHeight: 1.45, color: t.text }}>{s.lastUnblocked} can see you again, and you can see them. They were not told.</span>
          </div>
        )}
      </div>
    </div>
  );

  // ── chat list ────────────────────────────────────────────────────
  const chatList = s.chat && s.chat.view === 'list' && (
    <div style={overlayBase}>
      <header style={screenHeader}>
        <button onClick={closeChat} style={backBtn}><BackIcon color={t.text} /></button>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Chats</span>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 20px 40px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={() => openConvo('ines')} style={{ display: 'flex', gap: 12, alignItems: 'center', minHeight: 76, padding: '12px 0', border: 0, borderBottom: `1px solid ${t.border}`, background: 'none', cursor: 'pointer', textAlign: 'left' }}>
          <div style={{ width: 52, height: 52, borderRadius: 999, border: `1px solid ${t.border}`, background: t.avatarSm, flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
            <span style={{ fontFamily: FONT, fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>Ines</span>
            <span style={{ fontSize: 15, color: t.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.msgs.ines.length ? s.msgs.ines[s.msgs.ines.length - 1].text : 'New match · no messages yet'}</span>
          </div>
          <div style={{ width: 7, height: 7, borderRadius: 999, background: t.accent, flexShrink: 0 }} />
        </button>
        <button onClick={() => openConvo('maya')} style={{ display: 'flex', gap: 12, alignItems: 'center', minHeight: 76, padding: '12px 0', border: 0, borderBottom: `1px solid ${t.border}`, background: 'none', cursor: 'pointer', textAlign: 'left' }}>
          <div style={{ width: 52, height: 52, borderRadius: 999, border: `1px solid ${t.border}`, background: t.avatarSm, flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
            <span style={{ fontFamily: FONT, fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>Maya</span>
            <span style={{ fontSize: 15, color: t.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.msgs.maya.length ? s.msgs.maya[s.msgs.maya.length - 1].text : 'Say hello'}</span>
          </div>
          <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.04em', color: t.muted, flexShrink: 0 }}>3d</span>
        </button>
      </div>
    </div>
  );

  // ── conversation ─────────────────────────────────────────────────
  const convoId = s.chat && s.chat.id;
  const list = convoId ? s.msgs[convoId] || [] : [];
  const convoName = convoId === 'ines' ? 'Ines' : 'Maya';
  const convoMeta = convoId === 'ines' ? 'Matched today' : 'Matched 3 days ago';
  const showDelivered = list.length > 0 && list[list.length - 1].from === 'me' && !s.typing;
  const bubbleStyle = (m) =>
    m.from === 'me'
      ? { align: 'flex-end', bg: t.accent, fg: t.accentFg, bd: t.accent }
      : { align: 'flex-start', bg: t.card, fg: t.text, bd: t.border };
  const alsoBlockLabel = (label) => (
    <button onClick={() => set((p) => ({ alsoBlock: !p.alsoBlock }))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 56, border: `1px solid ${t.border}`, borderRadius: 10, background: 'none', padding: '0 16px', cursor: 'pointer', textAlign: 'left' }}>
      <span style={rowLabel}>{label}</span>
      <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: stateColor(t, s.alsoBlock) }}>{s.alsoBlock ? 'yes' : 'no'}</span>
    </button>
  );
  const convo = s.chat && s.chat.view === 'convo' && (
    <div style={overlayBase}>
      <header style={{ ...screenHeader, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          <button onClick={backToList} style={backBtn}><BackIcon color={t.text} /></button>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: t.text }}>{convoName}</span>
            <span style={rowValueMono}>{convoMeta}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginRight: -8 }}>
          <button onClick={askUnmatch} style={{ minHeight: 44, padding: '0 8px', border: 0, background: 'none', fontFamily: FONT, fontSize: 14, color: t.muted, cursor: 'pointer' }}>Unmatch</button>
          <button onClick={askReport} style={{ minHeight: 44, padding: '0 8px', border: 0, background: 'none', fontFamily: FONT, fontSize: 14, color: t.muted, cursor: 'pointer' }}>Report</button>
        </div>
      </header>

      {s.chatAction === 'unmatch' && (
        <div style={sheetScrim}>
          <div onClick={cancelChatAction} style={{ flex: 1 }} />
          <div style={sheetBody}>
            <div style={grabber} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Unmatch {convoName}?</span>
              <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>The chat disappears for both of you and can't be recovered. She isn't told.</span>
            </div>
            {alsoBlockLabel('Block her too')}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={cancelChatAction} style={{ ...ghostBtn, flex: 1, height: 52, fontSize: 16 }}>Keep the match</button>
              <button onClick={confirmUnmatch} style={{ ...primaryBtn, flex: 1, height: 52, fontSize: 16 }}>Unmatch</button>
            </div>
          </div>
        </div>
      )}

      {s.chatAction === 'report' && (
        <div style={sheetScrim}>
          <div onClick={cancelChatAction} style={{ flex: 1 }} />
          <div style={{ ...sheetBody, gap: 14, maxHeight: '82%', overflow: 'auto' }}>
            <div style={grabber} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: t.text }}>Report {convoName}</span>
              <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>Pick the closest category. We attach the recent messages so the reviewer has context.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {catList.map((c) => (
                <button key={c.key} onClick={() => set({ reportPick: c.key })} style={{ textAlign: 'left', minHeight: 52, padding: '14px 16px', border: `1px solid ${pill(t, c.on).borderColor}`, borderRadius: 10, background: pill(t, c.on).background, fontFamily: FONT, fontSize: 16, color: t.text, cursor: 'pointer' }}>{c.key}</button>
              ))}
            </div>
            {alsoBlockLabel('Block and unmatch her too')}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={cancelChatAction} style={{ ...ghostBtn, flex: 1, height: 52, fontSize: 16 }}>Cancel</button>
              <button onClick={confirmChatReport} disabled={!reportActive} style={{ flex: 1, height: 52, border: `1px solid ${ctaFill(t, reportActive).borderColor}`, borderRadius: 10, background: ctaFill(t, reportActive).background, fontFamily: FONT, fontSize: 16, fontWeight: 500, color: ctaFill(t, reportActive).color, cursor: 'pointer' }}>Send report</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.length === 0 && (
          <div style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center', padding: '0 12px' }}>
            <span style={{ fontSize: 16, lineHeight: 1.45, color: t.muted, textWrap: 'pretty' }}>You matched with {convoName}. Say something about her post — it works better than "hey."</span>
          </div>
        )}
        {list.map((m, i) => {
          const b = bubbleStyle(m);
          return (
            <div key={i} style={{ display: 'flex', justifyContent: b.align }}>
              <div style={{ maxWidth: '78%', padding: '12px 14px', borderRadius: 14, border: `1px solid ${b.bd}`, background: b.bg, color: b.fg, fontSize: 16, lineHeight: 1.4 }}>{m.text}</div>
            </div>
          );
        })}
        {s.typing && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '12px 14px', borderRadius: 14, border: `1px solid ${t.border}`, background: t.card, fontFamily: MONO, fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.muted }}>typing</div>
          </div>
        )}
        {showDelivered && <div style={{ textAlign: 'right', fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: t.muted }}>delivered</div>}
      </div>

      <div style={{ padding: '12px 20px 34px', borderTop: `1px solid ${t.border}`, display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <textarea value={s.msgDraft} onChange={(e) => set({ msgDraft: e.target.value.slice(0, 500) })} placeholder="Message" style={textarea({ flex: 1, minHeight: 52, maxHeight: 92, padding: '15px 14px', lineHeight: 1.4 })} />
        <button onClick={sendMsg} style={{ ...primaryBtn, width: 76, height: 52, fontSize: 16 }}>Send</button>
      </div>
    </div>
  );

  // ── profile detail ───────────────────────────────────────────────
  const profileDetail = s.profile && <ProfileDetail t={t} profile={s.profile} onBack={closeProfile} />;

  return (
    <>
      {safety}
      {prefs}
      {account}
      {preview}
      {edit}
      {blocked}
      {chatList}
      {convo}
      {profileDetail}
      {chatResult}
      {premiumSheet}
      {commentSheet}
    </>
  );
}
