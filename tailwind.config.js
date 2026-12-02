/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gallery: {
          wall: '#FAFAFA',
          plinth: '#FFFFFF',
          ink: '#111111',
          graphite: '#525252',
          muted: '#737373',
          stone: '#E5E5E5',
          subtle: '#F4F4F4',
        },
        border: '#E5E5E5',
        input: '#E5E5E5',
        ring: '#111111',
        background: '#FAFAFA',
        foreground: '#111111',
        primary: {
          DEFAULT: '#111111',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#F4F4F4',
          foreground: '#111111',
        },
        muted: {
          DEFAULT: '#F4F4F4',
          foreground: '#666666',
        },
        accent: {
          DEFAULT: '#F0F0F0',
          foreground: '#111111',
        },
        destructive: {
          DEFAULT: '#991B1B',
          foreground: '#FFFFFF',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#111111',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        DEFAULT: '2px',
        md: '3px',
        lg: '4px',
      },
      maxWidth: {
        gallery: '1320px',
      },
    },
  },
  plugins: [],
};
