export default [
  {
    ignores: [".next/**", "node_modules/**", "api/**", "dist/**"]
  },
  {
    files: ["**/*.{js,mjs,cjs,ts,jsx,tsx}"],
    rules: {
      "no-unused-vars": "warn"
    }
  }
];
