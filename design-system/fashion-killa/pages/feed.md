# Feed Override

The feed is the primary product surface. It should feel like a visual fashion discovery space, not an admin dashboard.

## Layout

- Keep the persistent desktop rail and five-item mobile navigation.
- Use a Pinterest-like masonry grid with two columns on small screens and up to five columns on wide screens.
- Preserve each uploaded image's intrinsic aspect ratio. Do not stretch images or add neutral letterbox bars.
- Keep card radii moderate (16-20px) and use semantic surface/border tokens.
- Keep the hero compact enough that the first row of content remains visible on desktop and mobile.

## Interaction

- Use familiar Lucide icons for like, comment, delete, search, and navigation controls.
- Keep icon-only controls labelled with `aria-label` and visible focus states.
- Keep touch targets usable on mobile and leave at least 8px between adjacent actions.
- Use restrained 150-300ms transitions. Respect `prefers-reduced-motion`.

## Content And Localization

- All product UI copy must come from the i18n dictionary. User captions and comments remain unchanged.
- Empty, loading, error, and unavailable-image states must be localized.
- Avoid fixed-height text containers that clip translated copy.

## Theme Constraints

- Keep the five existing palettes and Light/Dark/System modes.
- Reuse the existing semantic CSS variables. Do not introduce a second color-token system.
- Do not apply color overlays or filters to user-uploaded photography.

## Implementation Constraints

- Preserve Supabase queries, RLS behavior, and post engagement actions.
- Prefer Next.js image optimization when dimensions are known; for signed media URLs, preserve the current intrinsic-ratio rendering unless remote image configuration is explicitly added.
- Verify the feed at 375px, 768px, 1024px, and 1440px before delivery.

## Implementation Notes

- `FeedGrid` uses explicit CSS columns with `break-inside: avoid`; cards are inline blocks with intrinsic media height.
- Post media uses native `<img>` rendering because signed Supabase URLs are not configured as Next Image remote patterns. Width and height metadata are passed when available, while legacy assets still use `width: 100%` and `height: auto`.
- New uploads persist the browser-detected image dimensions in `media_assets`, reducing layout shift without imposing a shared aspect ratio.
- The editorial hero also uses natural image height instead of `object-fit: cover`, so user photography is not cropped.
- The feed has no promotional hero/banner. The first masonry card is the highest-engagement post for the last seven days and receives a semantic accent frame plus a localized one-line label.
