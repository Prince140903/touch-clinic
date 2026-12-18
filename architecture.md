# Architecture

The Touch Clinic is a Next.js App Router site with a file-backed content layer in `data/`. Public pages render from typed service and page content. `/admin` is a protected CMS foundation using an HttpOnly signed session cookie, with draft JSON stored separately from published JSON; publishing is isolated behind a server route ready for GitHub Contents API integration through environment variables.

## Design
The approved direction is an editorial luxury-clinic aesthetic: warm cream, espresso brown, and muted gold; Cormorant Garamond display type with Plus Jakarta Sans utility text; generous section rhythm, thin rules, image-led cards, and restrained transitions. The layout follows the supplied HTML and screenshots: utility strip, compact navigation, immersive hero, deep brown introduction band, four care cards, signature treatment tiles, clinical standard grid, CTA strip, and dark footer.
