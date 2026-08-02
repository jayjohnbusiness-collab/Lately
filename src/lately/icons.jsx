// Shared inline SVG icons, matched to the paths in the design source.

export const ChatIcon = ({ color, size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 21 21" fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round">
    <path d="M2.6 6.2a3 3 0 0 1 3-3h9.8a3 3 0 0 1 3 3v5.6a3 3 0 0 1-3 3H8.4L4.2 18v-3.2H5.6a3 3 0 0 1-3-3z" />
  </svg>
);

export const CommentIcon = ({ color, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round">
    <path d="M2.8 6.6a3.2 3.2 0 0 1 3.2-3.2h10a3.2 3.2 0 0 1 3.2 3.2v5.8a3.2 3.2 0 0 1-3.2 3.2H8.8L4.4 19v-3.4H6a3.2 3.2 0 0 1-3.2-3.2z" />
  </svg>
);

export const HeartIcon = ({ color, size = 23 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round">
    <path d="M12 20.2S3.6 15.1 3.6 9.5a4.6 4.6 0 0 1 8.4-2.6 4.6 4.6 0 0 1 8.4 2.6c0 5.6-8.4 10.7-8.4 10.7z" />
  </svg>
);

export const FeedIcon = ({ color }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round">
    <path d="M12 3.4 21 8l-9 4.6L3 8z" />
    <path d="M4.6 12.4 12 16.2l7.4-3.8" />
    <path d="M4.6 16.6 12 20.4l7.4-3.8" />
  </svg>
);

export const SearchIcon = ({ color }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round">
    <circle cx="11" cy="11" r="6.6" />
    <path d="m16 16 4 4" />
  </svg>
);

export const PlusIcon = ({ color }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round">
    <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4" />
    <path d="M12 8.6v6.8M8.6 12h6.8" />
  </svg>
);

export const BackIcon = ({ color, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 4.5 6.5 11l6.5 6.5" />
  </svg>
);

export const CheckIcon = ({ color }) => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3.5 8.4 3 3 6-6.4" />
  </svg>
);

export const ShareIcon = ({ color }) => (
  <svg width="21" height="21" viewBox="0 0 22 22" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="16.5" cy="5" r="2.6" />
    <circle cx="5.5" cy="11" r="2.6" />
    <circle cx="16.5" cy="17" r="2.6" />
    <path d="m7.8 9.7 6.4-3.4M7.8 12.3l6.4 3.4" />
  </svg>
);
