/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0ea5e9", // Neon Blue
        secondary: "#8b5cf6", // Purple
        accent: "#f43f5e", // Rose/Pink
        dark: "#030712", // Deep Dark
        glass: "rgba(255, 255, 255, 0.03)",
        "glass-border": "rgba(255, 255, 255, 0.08)",
      },
      backgroundImage: {
        'futuristic-gradient': 'radial-gradient(circle at center, #1e1b4b 0%, #030712 100%)',
        'neon-gradient': 'linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
