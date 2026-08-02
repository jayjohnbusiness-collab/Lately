// Static content from the design. Text is copied verbatim from the prototype.

// Feed posts, in order. `photo` posts show an image + caption; `prompt` posts
// are tappable cards that open the full profile.
export const POSTS = [
  {
    id: 'maya',
    type: 'photo',
    name: 'Maya',
    meta: '· 27 · 2 mi',
    age: 27,
    distance: '2 mi',
    photo: 'photo · a loaf of bread on a counter',
    caption: 'Third attempt, first edible one.',
    kind: 'photo · third loaf',
  },
  {
    id: 'devon',
    type: 'photo',
    name: 'Devon',
    meta: '· 31 · 4 mi',
    age: 31,
    distance: '4 mi',
    photo: 'photo · empty beach at sunrise',
    caption: 'Found this at 6am and had it to myself.',
    kind: 'photo · empty beach',
  },
  {
    id: 'priya',
    type: 'prompt',
    name: 'Priya',
    meta: '· 29 · 1 mi',
    age: 29,
    distance: '1 mi',
    label: 'The last thing I got obsessed with',
    answer: "Learning to make a decent loaf of bread. I'm about forty failures in and the last one was almost okay.",
    kind: 'prompt · the last thing I got obsessed with',
  },
  {
    id: 'theo',
    type: 'photo',
    name: 'Theo',
    meta: '· 26 · 7 mi',
    age: 26,
    distance: '7 mi',
    photo: 'photo · candid portrait, mid-laugh',
    caption: 'My sister took this and immediately deleted the twelve good ones.',
    kind: 'photo · candid portrait',
  },
  {
    id: 'june',
    type: 'prompt',
    name: 'June',
    meta: '· 24 · less than a mile',
    age: 24,
    distance: 'Less than a mile',
    label: 'Two truths and a lie',
    answer: "I've been struck by lightning. I speak Portuguese. I've met Dolly Parton.",
    kind: 'prompt · two truths and a lie',
  },
];

// Discover masonry. `h` is the tile height for photo tiles; prompt tiles size to
// content and are tappable (open profile).
export const DISCOVER = [
  { type: 'photo', name: 'Ines', meta: '33 · 3 mi', h: 210 },
  {
    type: 'prompt',
    name: 'Kwame',
    meta: '28 · 6 mi',
    age: 28,
    distance: '6 mi',
    label: "Sunday at 10am, I'm usually",
    answer: 'Halfway up something steep and regretting it.',
  },
  { type: 'photo', name: 'Sam', meta: '30 · 9 mi', h: 260 },
  { type: 'photo', name: 'Noor', meta: '29 · 2 mi', h: 175 },
  {
    type: 'prompt',
    name: 'Tal',
    meta: '32 · 5 mi',
    age: 32,
    distance: '5 mi',
    label: 'Give me a recommendation for',
    answer: 'Somewhere to eat alone with a book and no shame.',
  },
  { type: 'photo', name: 'Devon', meta: '31 · 4 mi', h: 230 },
];

export const DISCOVER_CHIPS = [
  { id: 'age', label: null }, // dynamic label
  { id: 'dist', label: null }, // dynamic label
  { id: 'kids', label: 'Wants kids' },
  { id: 'smoke', label: 'Non-smoker' },
  { id: 'active', label: 'Active this week' },
];

export const POST_QUESTIONS = [
  'The last thing I got obsessed with',
  'A skill I’m currently bad at',
  'Two truths and a lie',
  'Give me a recommendation for',
];

export const POST_SHOTS = [
  'photo · kitchen counter, morning light',
  'photo · the dog, mid-shake',
  'photo · street corner at dusk',
  'photo · hands on a steering wheel',
  'photo · half-finished puzzle',
];

export const ME_GRID = ['4', '11', '2', '7', '0', '5', '3', '1'];

export const REPORT_CATS = [
  'Fake profile',
  'Harassment',
  'Inappropriate photos',
  'Underage',
  'Scam or financial',
  'Met in person and felt unsafe',
];

export const EDIT_ATTRS = [
  'Non-smoker',
  'Sometimes drinks',
  'Wants kids',
  'Has a dog',
  'Grew up in Lisbon',
  'Runs slowly',
  'Early riser',
  'Vegetarian',
];

export const VALUE_GROUPS = {
  religion: ['Agnostic', 'Atheist', 'Buddhist', 'Catholic', 'Christian', 'Hindu', 'Jewish', 'Muslim', 'Sikh', 'Spiritual', 'Prefer not to say'],
  politics: ['Liberal', 'Moderate', 'Conservative', 'Apolitical', 'Other'],
  intent: ['Long-term', 'Short-term, open to more', 'Figuring it out'],
  family: ['Wants kids', 'Open to kids', 'Does not want kids', 'Has kids'],
};

export const DEFAULT_ANSWERS = {
  a: 'Saying no to a second coffee.',
  b: 'The year I lived above a bakery and gained nine pounds.',
  c: "A book that won't make me feel productive.",
};

export const INITIAL_MSGS = {
  ines: [],
  maya: [
    { from: 'them', text: 'Okay the bread photo got me. Do you proof overnight?' },
    { from: 'me', text: 'Cold retard in the fridge, twelve hours. It is the only reason it works.' },
  ],
};

export const INITIAL_BLOCKED = [
  { id: 'r1', name: 'Cam', when: 'Blocked in March' },
  { id: 'r2', name: 'Jordan', when: 'Blocked in January' },
];

// "props" from the design's data-props block.
export const LIKES_CAP = 3;
export const TOTAL_LIKES = 17;
