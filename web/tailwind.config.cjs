// Run from web/: npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i tailwind.input.css -o tailwind-portal.css --minify
module.exports = {
  content: ['./*.html', './*.js'],
  theme: { extend: {} },
  plugins: [],
};
