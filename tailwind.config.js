/** @type {import('tailwindcss').Config} */
// Las escalas de color apuntan a variables CSS (tripletes R G B) definidas en
// src/styles/globals.css: ahí viven el tema de noche (Gruvbox oscuro, en
// :root) y el de día (Gruvbox claro, en [data-theme='light']).
// Convención de las escalas: número alto = fondos y bordes, número bajo =
// texto. En el tema de noche el alto es oscuro; en el de día, claro.
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;
const scale = (family, nums) =>
  Object.fromEntries(nums.map((n) => [n, v(`${family}-${n}`)]));

export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        white: v('white'),
        gray: scale('gray', [100, 200, 300, 400, 500, 600, 700, 750, 800, 850, 900, 950]),
        green: scale('green', [100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
        yellow: scale('yellow', [100, 200, 300, 400, 500, 600, 700, 800, 900]),
        red: scale('red', [100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
        purple: scale('purple', [100, 200, 300, 400, 500, 600, 700, 800, 900]),
        blue: scale('blue', [200, 300, 400, 700, 900]),
        orange: scale('orange', [100, 300, 400, 500, 700, 900]),
        sky: scale('sky', [50, 300, 800, 900]),
        emerald: { 400: v('emerald-400') },
        cyan: { 300: v('cyan-300'), 400: v('cyan-400') },
      },
    },
  },
  plugins: [],
};
