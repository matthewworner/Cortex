import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                // Everforest accent colors
                everforest: {
                    red: "hsl(var(--everforest-red))",
                    orange: "hsl(var(--everforest-orange))",
                    yellow: "hsl(var(--everforest-yellow))",
                    green: "hsl(var(--everforest-green))",
                    aqua: "hsl(var(--everforest-aqua))",
                    blue: "hsl(var(--everforest-blue))",
                    purple: "hsl(var(--everforest-purple))",
                },
                // Stitch Design Colors
                "neon-cyan": "#00E5FF",
                "neon-pink": "#FF00E5",
                "neon-purple": "#7B00FF",
                "surface-dark": "#172A46",
                "background-dark": "#0A192F",
            },
            fontFamily: {
                display: ['var(--font-display)', 'system-ui', 'sans-serif'],
                sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'glow-primary': '0 0 15px rgba(0, 229, 255, 0.6), 0 0 5px rgba(0, 229, 255, 0.8)',
                'glow-pink': '0 0 15px rgba(255, 0, 229, 0.6), 0 0 5px rgba(255, 0, 229, 0.8)',
                'glow-purple': '0 0 15px rgba(123, 0, 255, 0.6), 0 0 5px rgba(123, 0, 255, 0.8)',
            },
            borderColor: {
                'glass-light': 'rgba(255, 255, 255, 0.5)',
                'glass-dark': 'rgba(0, 229, 255, 0.2)',
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'checkmark-draw': 'checkmark-draw 0.4s ease-out forwards',
                'success-glow': 'success-glow 0.8s ease-out forwards',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                'checkmark-draw': {
                    '0%': { 'stroke-dashoffset': '24' },
                    '100%': { 'stroke-dashoffset': '0' },
                },
                'success-glow': {
                    '0%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.7)' },
                    '100%': { boxShadow: '0 0 0 20px rgba(34, 197, 94, 0)' },
                },
            },
        },
    },
    plugins: [],
};

export default config;
