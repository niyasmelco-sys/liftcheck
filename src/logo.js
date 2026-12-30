// The LiftCheck mark: lift doors with a tick cut across them, under a lit "up" lamp.
export const COLORS = {
  blue: { name: 'Blue', main: '#1f4fd8', tint: '#eef2fd', lamp: '#9fe0ff', door: '#d9e4ff' },
  teal: { name: 'Teal', main: '#0a6670', tint: '#e8f4f4', lamp: '#8ff0df', door: '#cfe9e9' },
  graphite: { name: 'Graphite', main: '#2c323b', tint: '#f0f1f3', lamp: '#ffa23a', door: '#d6dae0' },
}
export const color = k => COLORS[k] || COLORS.teal
export const mark = ({ main: bg, lamp, door } = COLORS.teal) => `<path d="M50 7.5 59.5 20h-19Z" fill="${lamp}" stroke="${lamp}" stroke-width="2" stroke-linejoin="round"/><path d="M27 27H48.5V93H27a3 3 0 0 1-3-3V30a3 3 0 0 1 3-3Z" fill="#fff"/><path d="M51.5 27H73a3 3 0 0 1 3 3V90a3 3 0 0 1-3 3H51.5Z" fill="${door}"/><path d="M34 62 46 73.5 66.500 48" fill="none" stroke="${bg}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
