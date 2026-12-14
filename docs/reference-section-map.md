# Landing-page section audit

Reference: `/Users/sravan/Downloads/f3318956be870ef03dcb9b5ce6cd674e.mp4` (37 seconds). Reviewed the full recording as a one-second contact sheet, with the footer previously reviewed at 8–10 frames per second.

| Video time | Reference scene                                        | Firstpass counterpart                  |
| ---------- | ------------------------------------------------------ | -------------------------------------- |
| 0–5s       | Dashboard hero framed by rocks                         | Hero                                   |
| 5–11s      | Three feature cards                                    | PatientJourney                         |
| 11–18s     | Center card and branch transition                      | PlatformReel, inside JourneyExperience |
| 18–22s     | Connected architecture and three capability columns    | ConnectedPlatform                      |
| 22–26s     | Arc of integration badges                              | Integrations                           |
| 26–31s     | Raised comparison column over rocks                    | Comparison                             |
| 31–35s     | Closing message, nature capsules, buttons and activity | ClosingExperience                      |
| 35–37s     | Contact columns and bottom rock reveal                 | ContactFooter                          |

Removed from the rendered landing page: Fragmentation, PatientStory, AgentWorkforce, CareSolutions and BusinessImpact. These scenes have no counterpart in the recording. Their component source files and content remain available; they are no longer mounted or imported by the landing page.

Navigation: Platform and the hero scroll cue lead to the existing three-card/branch chapter (`#platform`). AI Agents leads to the agents listed in the branch scene (`#capabilities`). Removed the Solutions link with its removed section. Why FirstPass, About, Security and Contact retain working destinations. Contact's About destination is selected by label so navigation changes cannot shift its array index.

Validation: `scripts/smoke.mjs` verifies the exact retained section order, absence of the five extra sections, all fragment destinations, one remaining pinned scene, branch behavior, comparison, demo link, five viewport widths, mobile navigation and reduced-motion fallback. The dedicated footer regression verifies image reveal behavior after the changed page height.
