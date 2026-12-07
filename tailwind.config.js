/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: { navy: 'var(--navy)', cream: 'var(--cream)', coral: 'var(--coral)' }, fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Fraunces', 'Georgia', 'serif'] } } },
  plugins: [],
}
