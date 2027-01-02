// Version 2.2.19 is pinned because the pages were designed with it. Version 3 changes some styles.
module.exports = {
  purge: {
    enabled: true, // Keep only the classes used in these files
    content: ['./*.html', './JS/*.js'],
  },
  theme: {
    extend: {},
  },
  variants: {
    extend: {
      opacity: ['disabled'], // Fades the gallery arrows at the first and last photo
    },
  },
  plugins: [],
};
