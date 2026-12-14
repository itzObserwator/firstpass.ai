# Branch supporting-card redesign

Reference: uploaded `f3318956be870ef03dcb9b5ce6cd674e.mp4`, 13–17 seconds. Frames were re-extracted at 2fps to inspect the upper-left metric/action widget and lower-right layered notification.

The large middle card is excluded from this change: `JourneySurface`, its blue foliage artwork, 92% signal chart, 330×440 anchor, reveal/handoff and pointer response are preserved.

The previous visible description card and two duplicated status badges are replaced on animated desktop by the reference's two-widget arrangement:

- Compact pale translucent metric card, overlapping the upper-left edge. Value first, short source label, info ornament, full-width dark pill action and illustrative-sample label. The action uses the existing Firstpass “Request a demo” label and local `#demo` destination rather than a nonfunctional “View insight” control.
- Smaller lower-right notification: translucent header frame and inset white message. Both heading and message come from the current source capability.

Five source capabilities still rotate in the existing scroll scene. The detailed description/agent copy remains accessible and visible in mobile tabs and the reduced-motion layout. Desktop no longer shows it as a fourth floating panel. No historical bar chart or new healthcare results were invented.

Styles are isolated in `app/styles/branch-cards.css`, using the existing class names so scroll and independent hover transforms keep working. Mobile keeps the compact tab navigation introduced for the website audit, a 44px action target, and source sample labels.

Verification: `scripts/check-branch-cards.mjs` checks two supporting widgets, source text/action, overlap geometry, unchanged middle dimensions and default signal, all five mobile panels at 390/320px, touch targets, overflow and runtime errors. `test:audit`, `test:journey` and the production build verify the compact mobile and handoff behavior.
