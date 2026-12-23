/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        card: "6px",
        btn: "4px",
        input: "6px",
        chip: "999px",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        zh: ['"PingFang SC"', '"Microsoft YaHei"', "system-ui", "sans-serif"],
        display: ["Georgia", '"Times New Roman"', "serif"],
      },
      fontSize: {
        display: ["76px", { lineHeight: "1.12", letterSpacing: "-0.012em" }],
        h2: ["40px", { lineHeight: "1.28", letterSpacing: "-0.005em" }],
        h3: ["18px", { lineHeight: "1.4", letterSpacing: "0" }],
        lead: ["18px", { lineHeight: "1.7", letterSpacing: "0" }],
        body: ["16px", { lineHeight: "1.75", letterSpacing: "0" }],
        small: ["14px", { lineHeight: "1.6", letterSpacing: "0" }],
        micro: ["12px", { lineHeight: "1.5", letterSpacing: "0.04em" }],
      },
      maxWidth: {
        site: "1200px",
        form: "720px",
        reading: "68ch",
      },
      spacing: {
        section: "96px",
        "section-md": "64px",
        "section-sm": "56px",
        gutter: "20px",
      },
      boxShadow: {
        "elevation-card":
          "inset 0 1px 0 0 rgba(255,255,255,0.9), 0 16px 36px -24px rgba(122,58,79,0.22)",
        "elevation-float": "0 28px 60px -30px rgba(122,58,79,0.38)",
        "elevation-glow": "0 10px 30px -14px rgba(208,51,90,0.35)",
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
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
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        base: {
          DEFAULT: "#FFF7F0",
          soft: "#FFFFFF",
          raised: "#FFF1F5",
        },
        plum: "#3D2733",
        neon: {
          DEFAULT: "#2F9C7E",
          deep: "#1F7A60",
        },
        magenta: "#C42B5A",
        content: {
          hi: "#3D2733",
          mid: "#705361",
          low: "#7C6170",
        },
        hairline: "#F2D7DF",
        trust: "#1F7A60",
        brand: {
          DEFAULT: "#D0335A",
          deep: "#B02A4C",
          soft: "#FFE1E8",
        },
        berry: "#B23A68",
        sun: "#F6A23C",
        peach: "#FFB27A",
        "peach-soft": "#FFE7D6",
        sky: "#7AC4EA",
        "sky-soft": "#E2F4FE",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        float: {
          "0%, 100%": {
            transform: "translateY(0px)",
          },
          "50%": {
            transform: "translateY(-20px)",
          },
        },
        "beams-drift": {
          "0%, 100%": {
            transform: "translate3d(0, 0, 0)",
            opacity: "0.1",
          },
          "50%": {
            transform: "translate3d(-3%, 1.5%, 0)",
            opacity: "0.22",
          },
        },
        "screen-breathe": {
          "0%, 100%": {
            filter: "brightness(0.92)",
          },
          "50%": {
            filter: "brightness(1.04)",
          },
        },
        "point-breathe": {
          "0%, 100%": {
            opacity: "0.15",
          },
          "50%": {
            opacity: "0.5",
          },
        },
        "rise-in": {
          from: {
            opacity: "0",
            transform: "translateY(12px)",
          },
          to: {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 3s ease-in-out infinite",
        "beams-drift": "beams-drift 22s ease-in-out infinite",
        "screen-breathe": "screen-breathe 14s ease-in-out infinite",
        "point-breathe": "point-breathe 7s ease-in-out infinite",
        "rise-in": "rise-in 480ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
      typography: {
        DEFAULT: {
          css: { maxWidth: "100ch" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
};
