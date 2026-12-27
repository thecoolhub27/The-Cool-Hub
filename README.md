# The Cool Hub

Open `index.html` in a recent browser to review the site. Extract the ZIP first and leave the folder structure intact. No build, server, package installation or API keys are required. The map and WhatsApp links need internet access.

## How the site works

- `index.html` holds the business details, 12 repair options, booking dialog and search metadata. The AC problem options supply the service picker and form descriptions. Keep these options in the same order as the hero chapters.
- `style.css` defines the responsive layout, section transitions and reduced-motion rules. The locally hosted Manrope font is paired with a system serif for headings.
- `hvac-scroll.js` coordinates twelve scroll positions. The generated photographic scenes in `scenes/` use a shared 1672 × 941 coordinate system. During photo fallback, Three.js animates the air, vent blades and condenser rotor. Canvas draws smaller details such as the needles, drops and reflections on the photographed displays. Replacing an image requires checking its alignment against these effects.
- Select a scene from All services, scroll, or use the arrow keys while focused on a hero action. With reduced motion enabled, the controls let visitors browse the twelve scenes without a long pinned scroll. With WebGL unavailable, the photographs, captions and 2D details remain available.
- Refreshing or reopening the site starts at Home, including links with a saved section fragment. During a visit, navigation links still move between sections.
- Each option links to a local silent-playback MP4 via `data-video`. About uses a photorealistic consultation image with slow camera motion. Playback pauses offscreen and during bookings. The still photos and equipment effects serve as fallbacks for playback errors, reduced motion and supported data-saving browsers.
- `app.js` handles navigation, the service picker and WhatsApp enquiries. Each scene has a problem-specific booking button. The All services menu takes visitors to any scene. There is no separate service gallery.
- `brand.svg` is the logo and favicon. Keep `font-license.txt` and `three-license.txt` with their respective assets.

## Booking and publishing

The form creates a WhatsApp link containing the visitor's details. The customer must send the enquiry in WhatsApp and wait for confirmation. This static site has no booking database. Google Maps receives the business address for the embedded map.

The canonical URL and metadata target https://thecoolhubin.wordpress.com/. If changing domains, update the metadata and sitemap. Confirm the map pin and WhatsApp number before publishing.

The separate The-Cool-Hub-WordPress.zip is a classic WordPress theme. Install it on a site with theme uploads enabled. Its front-page.php contains the home page, including the optional email field. Theme asset paths resolve via WordPress. WordPress manages its own sitemap. The static ZIP is for local preview or static hosting only.
