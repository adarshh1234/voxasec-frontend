import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        vox: {
          red: '#F4433B',
          'red-hover': '#E0352D',
          black: '#080808',
          dark: '#101010',
          secondary: '#181818',
          card: '#1C1C1C',
          border: '#303030',
          'text-secondary': '#A1A1AA',
          'text-muted': '#71717A',
        },
      },
      backgroundImage: {
        'voxasec-grid':
          'linear-gradient(to right, rgba(244, 67, 59, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 67, 59, 0.05) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};

export default config;
