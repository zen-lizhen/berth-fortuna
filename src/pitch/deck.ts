/**
 * The look of the Dubai pitch deck (Fortuna by Berth), measured from its slides:
 * colours sampled from the slide images, type sizes matched against them.
 * Deck slides are 2560×1440; every size here is in those pixels.
 */
export const DECK = {
  width: 2560,
  height: 1440,
  margin: 120,
  bg: '#f0e9d9',
  card: '#f9f7f1',
  border: '#bbc6bb',
  ink: '#1c492f',
  body: '#524c3f',
  gold: '#b98a28',
  wash: '#ebe0c9',
  serif: 'Lora, Georgia, serif',
  sans: 'Inter, system-ui, sans-serif',
} as const;
