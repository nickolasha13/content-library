import type { Config } from 'tailwindcss'

export default {
  content: [
    "./assets/**/*.{js,jsx,ts,tsx}",
    "./templates/**/*.{html,twig}",
    "./src/**/*.{js,jsx,ts,tsx,php}",
  ],
} satisfies Config