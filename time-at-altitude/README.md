## Abstract glass field revision

Sparse, overlapping tapered reflection segments replace continuous outlines. Data fiber count and movement remain unchanged. A relaxed shared light field gives daylight a bright blue-white exposure, rich twilight and readable deep-blue nights. Refraction surfaces and soft starlight overlap in the spaces between data fibers. Hover enlarges diffusion and local material thickness, not lateral displacement or solid particle cores.

## Unified optical material

The visible sky exists only inside fixed-center glass fibers. A hidden solar/star field is refracted in narrow strips and alpha-masked by fiber transmission, then composited into the material. No independent sky, Sun or star layer is shown. Hover changes local width, transparency and embedded sparkle size without moving strand centers. Existing flight data, count formula, velocity rules and activity mapping are unchanged.

## Vertical curtain revision

Full-screen vertical glass fibers. Still by default; waking hover enables downward motion and a local lens, sleep/rest disables both. The horizontal elapsed-time interaction remains. Sky colors and star anchors feed the curtain; the larger Sun and rotating abstract limb are artistic renderings of the existing estimated solar model. Prior horizontal sources: `archive-horizontal/`.

# Latest revision: atmospheric band, constant-distance gold flow

This section supersedes older curved-Earth and cloud-control descriptions below. The globe, coastlines and sky controls are removed. The background uses a subtly tilted atmospheric band with black above/below, boosted stars, and solar/heading-dependent color placement. Color saturation and faint-star intensity are artistic. There is no claim of historical weather reconstruction.

Fibers sit lower, with continuous asymmetric widths, density increasing toward broad sections, pale gold/white cores, restrained cyan/pink accents and layered blur. Each path has a 1201-point cumulative arc-length table. Every light body travels at exactly the same viewport-scaled pixels/second, irrespective of strand width or curvature. Body tails taper against their full length and reset outside the visible region.

Research: DL5990's dated schedule maps to VS10, with a planned A330neo. Actual-aircraft search results conflict and were not independently verified; no actual-time override was made. 26H is aisle-side in the researched Premium layouts; a right-looking scenario is used only for that flight, not asserted as actual passenger gaze. All sources, limitations and 30-minute solar/heading tables are in the root plain-text dossier.

Validation includes constant arc-length travel, header clearance, all-flight rendering smoke checks, timezone/duration checks, solar reference and continuity tests. This is not browser visual verification; the environment still blocks the preview paths previously attempted.

# Current visual revision — warm fibers and curved Earth

The second page now uses gold/warm-white tapered ribbon bodies on stable cached paths, with broad cores and fine strands. Exposure wrapping occurs entirely offscreen and thickness is calculated on the full body, preventing clipping-induced width jumps. Sleep is a single steady filament; animation does not randomize geometry per frame. Hover progress is smoothed.

The fixed timeline axis has been replaced with a pointer-following H / MIN timer and airport-local clocks. Flight number, airline, each leg's local departure/arrival, date, next-day status and durations appear above the scene.

`sky.js` is embedded at the `SKY_IMPLEMENTATION` marker by the build script and test harness. It draws a circular Earth limb, thin atmosphere, existing Natural Earth coastlines, and selectable illustrated cloud scenarios. Solar calculations use Julian-century Meeus/NOAA equations. Bright-star and galactic-plane geometry use local sidereal time; the faint-star field, cloud deck, brightness and orbital viewpoint are artistic. Moonlight, actual weather, window direction and actual track are unknown. The sky panel explains these limitations. A source template is not the deliverable: open the built standalone HTML.

PVG–LGW regression: at +2h20 the modeled Sun is about −10.9°, not sunset; geometric daylight begins about +4h15. A prolonged low Sun along a westbound route is possible in this model, but is not evidence of the actual aircraft view. No claim of historical weather reconstruction is made.

Validation adds the NREL SPA reference case (within 0.06° for this simplified geometric implementation; this is not the full SPA), continuous event-boundary geometry and exact sleeping-strand convergence. Browser visual verification remains unavailable.

# Time at altitude — current version

Open `../TIME-AT-ALTITUDE.html` or `index.html`. Both are identical standalone HTML files with inline CSS, inline data/JavaScript and 13 pre-rendered flight rows. No server or adjacent resources are needed. `template.html`, `style.css`, `app.js` and `data/flights.js` are the editable sources.

The November 20 screenshots establish 13 journeys / 16 legs. Their current authoritative records are in `data/flights.js` and its generated `data/flights.json` export. All detailed provenance, unresolved distinctions, original spoken times, estimated bearings and minute-sampled daylight intervals are in `../FLIGHT-DATA-AND-SKY-NOTES.txt`. Ticket schedules are distinguished from user-reported/history times. Booking codes and ticket/payment identifiers are excluded.

The new screenshots establish JFK–LHR as Jan 27–28, DL5990 scheduled 21:30–09:20; add March 23 LHR–PEK–SHA and March 28 PVG–LGW; correct April 15 history times; establish June 10 departure as LGW; and correct August 23 origin to PVG. Rome Apr 5 retains the spoken 10:41–14:04 timeline and separately preserves the ticket schedule 10:40–14:20.

Archive: black background, small white labels, 2025 collapsed, 2026 expanded, 30% opacity becoming white on hover/focus. Full usable track width equals 24 elapsed hours. Dashed connections include waiting time. Dates stay in the data, not the archive rows.

Experience: expanding/converging light filaments, independently moving exposures, hover/touch elapsed-time guide, illustrative activity labels and estimated sky. Use left/right/Home/End on the inspection area, Escape/back to return, and Pause Motion or OS reduced-motion preference to stop animation. Activity tags have no click action yet.

Daylight model: great-circle route, uniform progress per leg, NOAA solar-elevation approximation. No actual flight tracking, weather, window direction, altitude horizon dip or refraction. Activities remain illustrative, never asserted as real personal activity records.

## Build and verification

Run `node check.cjs`, `node export-notes.cjs`, then `python3 build.py` from this folder. Checks cover all 13 elapsed durations, IANA timezone round-trips, activity coverage, finite route/solar computations, equinox sanity and mocked canvas/DOM rendering. Build verifies all 13 static rows and no external stylesheet/script references.

Browser visual verification remains unavailable in this environment: local server binding was denied and the embedded browser rejected file URLs. Automated checks do not constitute visual approval.
