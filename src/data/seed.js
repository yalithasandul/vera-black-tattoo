// Sample content so the demo feels alive on first load.
// `art` is a key into src/art/FlashArt.jsx; `image` (optional) is an external photo
// that falls back to the SVG art if it cannot load.

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=70`;

export const ARTIST = {
  name: 'Vera Black',
  specialty: 'Fine Line & Blackwork',
  studio: 'Hollow Pine Studio',
  city: 'Portland, OR',
  bookingStatus: 'Books Open for December',
  depositAmount: 50,
};

export const CATEGORIES = ['All', 'Traditional', 'Dark Art', 'Botanical', 'Micro', 'Available Only'];

export const PLACEMENTS = ['Forearm', 'Inner Arm', 'Calf', 'Ribcage', 'Shoulder', 'Thigh', 'Ankle', 'Sternum', 'Back'];

export const SEED_FLASH = [
  { id: 'f1', title: 'Roaring Panther', art: 'panther', category: 'Traditional', price: 380, hours: 3.5, size: '5–6 in', status: 'Available' },
  { id: 'f2', title: 'Dagger & Rose', art: 'dagger', category: 'Dark Art', price: 320, hours: 3, size: '5–6 in', status: 'Available' },
  { id: 'f3', title: 'Snake Strike', art: 'serpent', category: 'Dark Art', price: 360, hours: 3.5, size: '6–7 in', status: 'Available' },
  { id: 'f4', title: 'Sacred Heart', art: 'heart', category: 'Traditional', price: 300, hours: 2.5, size: '4–5 in', status: 'Claimed' },
  { id: 'f5', title: 'Memento Mori', art: 'skull', category: 'Dark Art', price: 340, hours: 3, size: '5 in', status: 'Available' },
  { id: 'f6', title: 'Colored Peony', art: 'peony', category: 'Botanical', price: 340, hours: 3.5, size: '5–6 in', status: 'Available' },
  { id: 'f7', title: 'Death’s-Head Moth', art: 'moth', category: 'Dark Art', price: 260, hours: 2, size: '4 in', status: 'Available' },
  { id: 'f8', title: 'Spider Web', art: 'spider', category: 'Micro', price: 160, hours: 1, size: '2–3 in', status: 'Available' },
];

export const SEED_RESERVATIONS = [
  { id: 'r1', ref: 'VB-2041', flashId: 'f4', flashTitle: 'Sacred Heart', name: 'Marcus Lee', email: 'marcus.lee@example.com', instagram: '@marcus.ink', placement: 'Forearm', date: '2026-12-03', time: '12:00', deposit: 50, balance: 250, status: 'Deposit Paid', createdAt: '2026-11-20T10:12:00Z' },
  { id: 'r2', ref: 'VB-2047', flashId: 'f0', flashTitle: 'Tiny Swallow (Nov drop)', name: 'Priya Natarajan', email: 'priya.n@example.com', instagram: '@priya.draws', placement: 'Ankle', date: '2026-12-05', time: '15:00', deposit: 50, balance: 90, status: 'Approved', createdAt: '2026-11-22T17:40:00Z' },
];

export const SEED_REQUESTS = [
  { id: 'c1', ref: 'CR-118', name: 'Jordan Reyes', email: 'jordan.reyes@example.com', instagram: '@jreyes', concept: 'A fine line botanical sleeve start: wild foxglove and bracken wrapping the forearm, with a small moth hidden in the leaves.', styles: ['Fine Line', 'Botanical'], placement: 'Forearm', size: 7, unit: 'in', budget: 900, days: ['Tue', 'Thu'], images: [], status: 'Pending Review', createdAt: '2026-11-24T09:05:00Z' },
  { id: 'c2', ref: 'CR-119', name: 'Sam Okafor', email: 'sam.okafor@example.com', instagram: '@sam.okf', concept: 'Blackwork raven in flight over a crescent moon, heavy blacks with negative-space feathers. Memorial piece for my grandmother.', styles: ['Blackwork', 'Dark Art'], placement: 'Shoulder', size: 6, unit: 'in', budget: 650, days: ['Sat'], images: [], status: 'Approved', createdAt: '2026-11-18T14:22:00Z' },
  { id: 'c3', ref: 'CR-120', name: 'Elena Varga', email: 'elena.v@example.com', instagram: '@elenavarga', concept: 'Tiny script “still here” in my own handwriting with a single line heartbeat under it.', styles: ['Micro', 'Script'], placement: 'Inner Arm', size: 5, unit: 'cm', budget: 150, days: ['Wed', 'Fri'], images: [], status: 'Deposit Paid', createdAt: '2026-11-25T19:48:00Z' },
];

// Days the studio is closed (0 = Sun, 1 = Mon).
export const CLOSED_DAYS = [0, 1];
export const TIME_SLOTS = ['10:00', '12:00', '15:00', '17:30'];

// Real photos — every id here was checked to load and to actually show tattoo work.
export const HEALED = [
  { id: 'h1', title: 'Fine line wreath & script', placement: 'Forearm', weeks: 8, art: 'fern', photo: U('photo-1542727365-19732a80dcfd') },
  { id: 'h2', title: 'Fine line peony', placement: 'Forearm', weeks: 10, art: 'peony', photo: U('photo-1562962230-16e4623d36e6') },
  { id: 'h3', title: 'Blackwork sleeve', placement: 'Upper arm', weeks: 12, art: 'serpent', photo: U('photo-1604374376934-2df6fad6519b') },
  { id: 'h4', title: 'Full back piece', placement: 'Back', weeks: 16, art: 'skull', photo: U('photo-1611501275019-9b5cda994e8d') },
];

export const STUDIO_PHOTOS = [
  { id: 's1', caption: 'Lining a forearm piece', photo: U('photo-1565058379802-bbe93b2f703a') },
  { id: 's2', caption: 'Shading session, hour three', photo: U('photo-1568515045052-f9a854d70bfd') },
  { id: 's3', caption: 'Hand work, healed', photo: U('photo-1475695752828-6d2b0a83cf8a') },
];

export const SKETCHBOOK = [
  { art: 'cheshire', title: 'Cheshire Cat', note: 'mad hatter grin' },
  { art: 'eye', title: 'All-Seeing', note: 'sun-ray eye' },
  { art: 'lantern', title: 'Serpent & Lantern', note: 'coiled guardian' },
  { art: 'key', title: 'Skull Key', note: 'ornamental' },
  { art: 'dragon', title: 'Eternal Void Dragon', note: 'cosmic serpent' },
  { art: 'panther', title: 'Panther', note: 'traditional head' },
  { art: 'heart', title: 'Sacred Heart', note: 'pierced & crowned' },
  { art: 'swallow', title: 'Homebound', note: 'wherever that may be' },
];

export const FAQ = [
  { group: 'Deposits', items: [
    { q: 'Why is the deposit non-refundable?', a: 'Your $50 deposit holds your slot and pays for the time spent preparing your stencil. It comes off your final price on the day. It cannot be refunded, but it can move with you once if you reschedule in time.' },
    { q: 'How do I pay the balance?', a: 'The balance is due at the end of your session. Card, cash and Apple Pay are all fine. Tips are welcome but never expected.' },
  ]},
  { group: 'Rescheduling', items: [
    { q: 'Can I move my appointment?', a: 'Yes, once, with at least 72 hours’ notice. Message the studio or reply to your booking email and your deposit moves to the new date.' },
    { q: 'What if I am late or miss it?', a: 'Over 20 minutes late counts as a no-show. A no-show or a change inside 72 hours forfeits the deposit and you will need a new one to rebook.' },
  ]},
  { group: 'Pain management', items: [
    { q: 'How much will it hurt?', a: 'Fine line work is lighter than most people expect. Ribs, sternum, ankles and the back of the knee are the spiciest spots. Forearm, outer thigh and calf are the easiest.' },
    { q: 'Can I use numbing cream?', a: 'Please ask first. Some creams change how the skin takes ink. Eat a proper meal, drink water and skip alcohol the night before. That helps more than anything.' },
  ]},
  { group: 'Aftercare', items: [
    { q: 'First 24 hours', a: 'Keep the second-skin film on for 24 hours. A little ink and fluid under it is normal. Do not peel it early.' },
    { q: 'Days 2 to 14', a: 'Remove the film in a warm shower and wash gently with unscented soap. Pat dry and apply a thin layer of unscented lotion 2–3 times a day. No picking, no scratching, no soaking in baths, pools or the sea.' },
    { q: 'Weeks 2 to 6', a: 'Flaking and a cloudy look are normal while it settles. Keep it moisturised and out of direct sun. After that, SPF 50 on it forever keeps the lines crisp.' },
  ]},
  { group: 'Age & ID', items: [
    { q: 'Do I need ID?', a: 'Yes. You must be 18 or older and bring a valid photo ID to every appointment, no exceptions.' },
  ]},
];

export const STYLE_TAGS = ['Fine Line', 'Blackwork', 'Botanical', 'Dark Art', 'Micro', 'Script', 'Ornamental', 'Neo-Traditional'];
export const BUDGET_TIERS = [
  { label: 'Small', range: '$150–300', value: 250 },
  { label: 'Medium', range: '$300–600', value: 450 },
  { label: 'Large', range: '$600–1,200', value: 900 },
  { label: 'Project', range: '$1,200+', value: 1500 },
];
export const WEEKDAYS = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
