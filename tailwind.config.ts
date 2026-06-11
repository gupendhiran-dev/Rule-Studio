import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        jumio: {
          green: '#00C853',
          'green-dark': '#00A846',
          'green-light': '#E8F9F0',
          sidebar: '#1A1D21',
          'sidebar-hover': '#2A2D31',
          'sidebar-active': '#2A2D31',
          header: '#FFFFFF',
          bg: '#F5F6F8',
          card: '#FFFFFF',
          border: '#E5E7EB',
          text: '#1A1D21',
          'text-muted': '#6B7280',
          'text-light': '#9CA3AF',
          blue: '#1976D2',
          'blue-light': '#E3F2FD',
          orange: '#FF6D00',
          'orange-light': '#FFF3E0',
          red: '#D32F2F',
          'red-light': '#FFEBEE',
          yellow: '#F59E0B',
          'yellow-light': '#FFFBEB',
          purple: '#7C3AED',
          'purple-light': '#EDE9FE',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
export default config
