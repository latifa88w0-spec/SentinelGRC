/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171923",
        field: "#f7f8fb",
        line: "#d9dee8",
        ocean: "#0f766e",
        signal: "#2563eb",
        amber: "#b45309",
        danger: "#b91c1c"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(23, 25, 35, 0.08)"
      }
    }
  },
  plugins: []
};
