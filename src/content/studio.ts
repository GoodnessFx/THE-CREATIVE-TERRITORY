export const chapters = [
  ['showreel', 'Showreel'], ['territories', 'The Territories'], ['films', 'Featured films'], ['studio', 'The Studio'], ['gallery', 'Gallery'], ['booking', 'Build your shoot'], ['credits', 'Contact'],
] as const

export const projects = [
  ['weddings', 'Weddings', 'A quiet forever', 'An intimate wedding editorial in emerald and gold, built around gestures, light and the space between them.', '/media/tct-couple-07.jpg'],
  ['fashion', 'Fashion', 'Velvet & poise', 'Velvet, rhinestones, and a whole lot of poise—sculptural silhouettes set against saturated studio light.', '/media/tct-poise-03.jpg'],
  ['portraits', 'Portraits', 'A face in the dark', 'Low-key portraiture shaped by a single shaft of light and a generous amount of shadow.', '/media/tct-noir-04.jpg'],
  ['music-videos', 'Music Videos', 'Violet frequency', 'A visual treatment for a performance driven by movement, texture and saturated ultraviolet light.', '/media/tct-violet-01.jpg'],
  ['events', 'Events', 'After the lights', 'A vibrant, candid approach to the moments and personalities that make a room feel alive.', '/media/tct-profile.png'],
  ['commercials', 'Commercials', 'Earned, not given', 'Clean, commanding editorial portraiture and brand film work with precision lighting.', '/media/tct-burgundy-05.jpg'],
].map(([slug, name, title, description, image], i) => ({ slug, name, title, description, image, number: String(i + 1).padStart(2, '0') }))

export const media = {
  reel: '/media/concept-reel.mp4',
  studio: '/media/studio-concept.webp',
  reels: ['/media/tct-poise-03.jpg', '/media/tct-white-06.jpg'],
  director: '/media/tct-profile.png',
  spotlight: '/media/tct-spotlight-02.jpg',
}

export const studioGear = [
  { label: 'Key light', x: 26, y: 32, detail: 'A broad, soft source for portraits, fashion and product work.' },
  { label: 'Camera position', x: 53, y: 50, detail: 'A center mark for controlled camera movement and a repeatable shot.' },
  { label: 'Accent light', x: 82, y: 42, detail: 'A color accent for backgrounds, edges and separation.' },
]

export const faq = [
  ['What kinds of shoots do you take on?', 'Portraits, weddings, lifestyle, fashion, headshots (@headshotglobe), music videos and commercial film briefs (@tctfilms).'],
  ['Where is The Creative Territory based?', 'Our studio (@tctspacelagos) is based in Lagos, Nigeria. Exact venue and call-sheet details are shared upon booking confirmation.'],
  ['Can I bring my own references?', 'Yes. Save visual references from the gallery to the mood board and include them in your shoot brief.'],
  ['How do I confirm a booking or get rates?', 'Build your shoot brief in Scene 10 and send it directly to thecreativeterritory@gmail.com or via Instagram DM (@thecreativeterritory) to confirm dates, rates, and deposit.'],
]

export const steps = [
  { title: 'What are we shooting?', options: projects.map(p => p.name) },
  { title: 'Where are we shooting?', options: ['TCT Space Lagos (Studio)', 'On location', 'To be decided'] },
  { title: 'How long do you need?', options: ['2 hours', '4 hours', '8 hours', 'Multi-day'] },
  { title: 'Who’s on the crew?', options: ['Solo photographer', 'Photo + video', 'Full crew', 'Help me decide'] },
  { title: 'Anything extra?', options: ['No extras', 'Behind the scenes', 'Retouching', 'Behind the scenes + retouching'] },
]

// No published rates have been supplied. Do not substitute speculative prices.
export const publishedRates: Record<string, number> = {}
export const soundtrack = {
  title: 'Asibe Happy',
  artist: 'Trinix Remix, Onset Music Group',
  src: '/media/asibe-happy.mp3',
  spotify: 'https://open.spotify.com/track/7pxyrmw6xrmjRCxMSgGhLK?si=f6414e5526c04d14',
}

export const contact = {
  email: 'thecreativeterritory@gmail.com',
  whatsapp: '', // Add studio WhatsApp number in international format without + (e.g. '2348012345678') when ready
  instagram: 'https://www.instagram.com/thecreativeterritory/',
  filmsInstagram: 'https://www.instagram.com/tctfilms/',
  studioInstagram: 'https://www.instagram.com/tctspacelagos/',
  headshotInstagram: 'https://www.instagram.com/headshotglobe/',
  map: 'https://www.google.com/maps/search/?api=1&query=Lagos%2C%20Nigeria',
}
