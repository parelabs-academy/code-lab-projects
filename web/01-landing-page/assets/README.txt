FlowAI Landing Page — Assets Directory
=======================================

Place the following image assets in this folder:

Required:
---------
og-image.png         (1200x630px) — OpenGraph/Twitter Card social preview image
                     Should show the FlowAI logo + tagline on a dark background.

favicon.ico          (32x32, 16x16) — Browser tab icon
favicon-32.png       (32x32px PNG)
favicon-192.png      (192x192px) — Android home screen icon
apple-touch-icon.png (180x180px)  — iOS home screen icon

Optional (if you want real screenshots):
-----------------------------------------
dashboard-preview.png  (1440x900px) — Full dashboard screenshot for hero mockup
                                       The hero currently uses a pure CSS mockup.
                                       Replace the .hero-mockup div with an <img>
                                       if you have a real screenshot.

hero-bg.webp           — Subtle background texture/gradient (used as body background)

Notes:
------
- Use WebP format where possible for smaller file sizes.
- All images should be optimized (TinyPNG, Squoosh, etc.).
- The current implementation works perfectly without any images —
  all visuals are achieved with CSS gradients, SVG icons, and
  the animated HTML mockup in the hero section.
