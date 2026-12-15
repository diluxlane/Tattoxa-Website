# Tattoxa — Website

A dark, cinematic tattoo studio site, built as a Zyberlane concept project: the design's full
section set (hero with framed portrait, story, signature styles, artists, four feature films,
testimonials with a 4.9 rating, client logos, booking form, 15% first-tattoo band, FAQ and a
closing call to action) and its motion.

**Live:** https://tattoxa-website-zyberlane.vercel.app

![Hero](screenshot-hero.jpg)

![Featured work](screenshot-portfolio.jpg)

![Mobile](screenshot-mobile.jpg)

## About the build

- Static site: one page, no framework, no build step
- GSAP + ScrollTrigger with Lenis smooth scrolling, all libraries self-hosted
- Reveals reproduce the original's own motion (100px rise, fade, ~1.5s expo-out), measured from the live page
- Motion chosen from the Zyberlane skill library (site-ux-ui-animation-master-guide,
  website-build-checklists) rather than invented per section
- Responsive from 320px to 1920px, verified at ten widths with no horizontal overflow
- Reduced motion: reveals resolve instantly, parallax and the custom cursor are off
- Images as webp at slot-specific sizes; desktop page weight about 1.4 MB

## Credits

- Inspired by Tattoxa (https://tattoxa.framer.website/), a tattoo studio template by Pixcut Studio LLC.
- Concept project. Not affiliated with, endorsed by or commissioned by Pixcut Studio LLC or any studio.
- Adapted by Zyberlane.
- Presented by Zyberlane.
- Imagery from the original template; type Cormorant Garamond and Inter, self-hosted, OFL.

## Structure

```
index.html          single page
assets/css/styles.css   tokens, layout, responsive rules
assets/js/main.js       motion, slider, accordion, form, credits card
assets/img          webp stills
assets/fonts        self-hosted Bodoni Moda and Inter (woff2)
assets/vendor       gsap, ScrollTrigger, lenis (self-hosted)
404.html            not-found page
```

Presented by Zyberlane.
