## New standalone prototype — November 20, 2026

Open `TIME-AT-ALTITUDE.html` for the new flight archive and light-fiber experience. It includes all CSS, data and scripts in one file. The previous prototype remains in the root `index.html`.

`FLIGHT-DATA-AND-SKY-NOTES.txt` is the plain-text dossier with all current flight records, provenance, estimated flight bearings and day/twilight/night intervals. It is readable directly in Finder/TextEdit. Editable website sources and checks are in `time-at-altitude/`.

## Screenshot-guided optical volume — November 13, 2026

The four supplied video stills show broad luminous spindle-like bodies, fine sharp filaments, very long tapered ends and graduated halos. This revision translates that cross-section and silhouette to the existing warm curved route; it does not copy the reference's vertical layout or blue palette.

- Bright sections now have variable-width ribbon geometry along the real spectrum curve, rather than constant-width strokes. Each body's middle is fuller and both ends taper naturally.
- Six nested, low-opacity cross-section layers form the halo, luminous body and fine inner core, without canvas downsampling or full-field blur. Broad bodies coexist with fine strands according to the existing thickness distribution.
- Counts (120 right, 60 left), baseline speeds (1.2 / 0.6 with ±5% strand variation), per-strand sleep dimming, geographic framing and time interactions are unchanged.
- Reference stills were visually inspected. The resulting website remains pending browser visual verification; static code checks are not a visual comparison.

## Strand-level sleep shading and alignment — November 13, 2026

Latest settings supersede previous global sleep-mask and fixed per-strand speed notes.

- Removed the shared destination-in darkness mask entirely. Each fiber now generates its own opacity pockets and softly staggered sleep transitions, including its carrier and glow. Dimming occurs in the emitted strand colors before compositing, with phase/lane variation, not a vertical shadow over the canvas.
- The thicker fibers have larger luminous cores (up to 8.5px) and slightly wider halos; fine strands remain distinct.
- Keep 120 right / 60 left fibers. Right 1.2× and left 0.6× are now baselines with a stable ±5% per-fiber multiplier, as requested for varied motion. Counts, route geometry and flight time calculations remain unchanged.
- Both city timezone blocks are right-aligned; Flight Duration stays left. Duration units are lowercase: `52 m`, `1 h`, `1 h 53 m`.
- 24 automated tests pass. The actual browser rendering remains unverified in this environment.

## Current light, reading and flight overlay — November 13, 2026

This section supersedes earlier speed and ticket-layout instructions.

- Keep the approved map composition and boundary brightness. Keep 180 fibers: 120 screen-right / 60 screen-left for this route.
- New fixed speed multipliers: **right 1.2× / left 0.6×**, using base 0.165 route spans/second (0.198 right / 0.099 left). No changes to flight duration or timezone calculations.
- Broader strand cores and layered halos retain long tails and varied lengths. A fixed journey-position opacity mask covers carriers, glow and bright cores together: Deep Sleep is 0.07 versus awake/eating 1.0. Long bright sections must dim when crossing sleeping regions; the brightness regions do not travel with individual heads.
- The vertical inspection guide is 170–260px tall. Flight Duration, Los Angeles Time Zone and New York Time Zone share a three-column row, with larger readings; narrative sits below. Elapsed time displays `52 M`, `1 H`, `1 H 53 M`.
- Plane hover now uses an open scene layout inspired by the supplied sketch: visible cities/airport codes, header name and seat, central time difference, right-side flight facts and Spirit at bottom left. No boarding-pass card, perforations or stub.
- Reference video found at `/Users/evali/Documents/Codex/2026-11-11/new-chat/reference.mp4`. Native playback is unavailable and offline AVFoundation extraction returned Cannot Decode; no claim of matching unseen video frames.
- 24 automated checks pass, including exact new translation speeds, elapsed formatting/UTC preservation, and sleep-to-awake brightness contrast. Browser visual verification remains unavailable.

## Optical density revision — November 13, 2026

Latest visual settings supersede older short-streak notes. The approved globe size, camera fit and airport coordinates are unchanged.

- Preserve the current allocation: 180 fibers, 120 screen-right and 60 screen-left for EWR–LAX. Translation remains right 1.0× / left 0.8× with base rate 0.165; no random translation-speed multipliers.
- Extend independent exposures from roughly 4–15% to 21–72% of the route span. Each existing fiber has a faint carrier plus travelling, uneven bright sections and a long fade. These are rendering layers of the same 180 fibers, not added quantity categories.
- Broaden lane separation and raise strand brightness/width, retaining fine cores, varied lengths, native pixel resolution and zero shadow blur. Distribute highlights along the strand instead of concentrating them in one projectile-like head.
- Boundary colors: country #686868, coast #494949, admin #454545. Land/ocean colors remain unchanged.
- Existing quantity, direction, speed and geometry tests pass. Browser visual verification is still unavailable; this is a visual iteration for user review.

## Current continuation — November 13, 2026

The latest “Projection and optical fidelity” section supersedes older layout notes below. The current working copy is `/Users/evali/Documents/ChatGPT/prototype2`.

- Airport overlay dots are mounted after Globe.GL initialization, which clears its host; this prevents their accidental removal. Geographic coordinates remain unchanged.
- Both canvases use native device pixel ratio. Globe framing has a single full-viewport CSS definition; screen-space label offsets remain independent.
- Coastline geometry is prepared once. Country-selected admin chunks are parsed once and cached.
- `scripts/build-preview.py` now synchronizes CSS as well as JavaScript into the standalone HTML.
- Validation: 22 automated tests pass. Three new mathematical projection/lifecycle checks cover 1440 × 900, 1024 × 768 and 600 × 768, including offscreen sphere center, limb clearance, horizontal margins, endpoint span and marker survival. These use a perspective-camera model and a mocked Globe lifecycle, not a real WebGL browser.
- Actual browser appearance and motion remain unverified: the environment denied local server binding and browser file-URL navigation. Do not interpret automated tests as visual approval. The previous localhost URL is not confirmed running in this session.

## Surface depth and marker cleanup

- Removed the rendered airport cylinders and yellow moving cylinder entirely. Airport coordinates and great-circle position calculations remain internal; they still control camera framing and long-route follow. Static routes no longer request globe renders during hover.
- Camera fitting now penalizes geographic endpoints within 10vh of the projected horizon and requires a larger front-facing margin. The desired route center moves to 60vh, placing the geography on the visible surface rather than the limb. Coordinates and globe geometry are unchanged.
- City label groups move down a further 3vh. Light spectrum, quantity, speed, hover clock and ticket behavior are unchanged.
- Existing Natural Earth low-resolution land polygons generate one flat-color globe texture at initialization: ocean #050505, land #151515, with the existing faint country boundary lines. No satellite image, terrain relief, cloud layer or sunlight model. Texture is not recreated on hover.
- Browser visual confirmation remains pending; no visual-match claim is made from code checks alone.

## Current map, direction and ticket system

### Geographic span policy

EWR → LAX great-circle distance, calculated from the airport coordinate dataset, is the fixed reference span. Every route at or below that distance stays static, including the reverse route and routes on other continents. Administrative states are not the criterion. Longer routes alone may use progress-follow rotation. This rule lives in `js/map-policy.js`; viewport boundaries no longer determine whether a short route rotates.

The current route is EWR → LAX, so the static view is fitted around the real North American endpoints. A projection-order bug was corrected: Globe.GL batches size/view-offset setters, so the camera aspect and view-offset projection must be synchronized immediately **before** searching for the route framing. Previously the search could use stale projection data, resulting in a different geographic patch appearing in the final view. No geography is relabeled or distorted.

### Direction and label placement

For westbound travel, the right departure side is 20% of viewport height above the left arrival side (32vh versus 52vh). Eastbound routes reverse that slope. This is independent of ELAPSED/TIMEZONE beam directions and their speed/count formulas.

For the current record, New York's label moves up 10vh from the prior layout; the Los Angeles/LAX label group moves down 10vh, with the Los Angeles city name an additional 10vh lower (20vh total). These offsets are viewport-height percentages. The 13% left/right margins and minimum viewport remain.

### Optical treatment

Brightness gain is 1.3, strand-width gain 1.22, with a broader lane envelope. Colors, quantities, direction rules and movement speeds stay unchanged. Both endpoints share the same mirrored opacity falloff. The special LA-only hard clipping silhouette is removed, avoiding the chopped-off appearance.

### Flight details

Plane hover reveals a dark boarding-pass card, with a fine outline, dashed tear line, notch details, route/airport codes, passenger, seat, local departure/arrival times, duration, timezone difference, and a Spirit wordmark in the stub. Hover-away behavior is unchanged. No fictional flight number, gate or barcode is introduced.

Validation: 19 automated checks pass, including exact EWR–LAX threshold, reverse/short routes, long JFK–PVG route and responsive spectrum bounds. Local preview responds at http://localhost:8000/. Actual browser visual confirmation remains pending.

## Current implementation — stable spectrum and minimal globe

- Retain the single installed Globe.GL renderer. Satellite texture and atmospheric effect are disabled. Render a neutral near-black sphere, static Natural Earth 1:110m country/coast outlines, two airport markers and an estimated-position marker. Boundaries are derived directly from https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson (public domain), with coordinates rounded to four decimals. No fabricated geography.
- `FiberArc` is now independent of the camera: anchors are 13% and 87% of viewport width and recompute immediately on resize/fullscreen. Invalid/offscreen projected coordinates cannot replace them. City headings describe the timeline endpoints; globe airport markers retain actual geographic positions. This prevents globe framing/rotation from moving the spectrum outside the viewport.
- Minimum presentation viewport: 760×560 CSS pixels. Smaller windows show an explicit expand-window message; no attempt is made to force a desktop arrangement into a phone-sized viewport.
- Fullscreen and ordinary preview use the same coordinate system. The optical renderer and fiber quantity code are byte-for-byte unchanged in this pass. Hover time math is unchanged; its existing progress result additionally emits `flight-progress` for the globe controller.
- Globe angular scale/horizon composition remains fixed for a given viewport. After an initial orientation search, the controller samples the entire route: when both endpoints and the route fit, the globe stays static throughout hover. Otherwise, great-circle interpolation supplies an estimated position; the controller turns only when that position leaves a visibility deadband, smoothly following the shortest orientation path. No full-turn animation or forced simultaneous visibility for long routes.
- No camera changes are propagated into the spectrum layout. One renderer, one texture-free surface, one preloaded boundary dataset. Borders/markers are reused. Only camera and current-position data change during inspection. The renderer is idle when movement settles.
- Great-circle positions are estimates, not historical aircraft tracking. Near-antipodal routes use a deterministic great-circle plane because the shortest path is not unique.
- 17 automated checks passed, including viewport changes at 760×560, 800×600, 1440×900 and 2560×1440, rejected invalid anchors, and great-circle date-line/pole handling. HTTP preview returns 200. Browser visual/performance verification is still pending.

### Open in Chrome or another browser

On this Mac, use http://localhost:8000/ while the local preview server is running. This is not a public internet URL. Start it again from the project parent with:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototype2
```

No GitHub remote or published Pages URL is configured in this workspace. The project remains static HTML suitable for GitHub Pages.

## Current framing: planetary limb, not a complete disk

Supersedes the previous sphere-first composition. Only globe framing and its container changed; optical, time and interaction source files are unchanged (verified by hashes).

The globe radius projects to max(1.3 × viewport width, 1.25 × viewport height). Perspective FOV and Globe.GL off-axis view offset place the physical sphere center below the screen and to the right. The midpoint horizon is targeted at 29% viewport height; the right-edge horizon is 20% viewport height above the left edge. This is a projection of actual 3D sphere geometry, not a CSS transform, mask, or drawn curve. The full-height viewport clips both sides and the bottom. No fallback to a complete disk is used.

Airport coordinates are untouched. The camera begins at a route-derived oblique orientation, checks front-surface visibility, and searches nearby orientations for projected airport visibility. Radius/composition remains fixed during this search. Extremely long or near-antipodal routes may not allow both endpoints in the visible horizon strip; do not falsify coordinates or silently shrink the globe to solve that limitation.

Projection checks passed at 1440×900, 1920×1080, 600×900 and 390×844: center below viewport, left/right clipping, positive sky margins, and exact 20% edge-height difference. These are geometric checks, not browser screenshots; visual confirmation remains pending. Existing dim texture and restrained rim are preserved. Solar-time features remain deferred.

## LA endpoint refinement

The left/Los Angeles anchor now uses a narrow taper envelope and short opacity fade to prevent overlapping round stroke caps from forming a rounded bulb. The New York end, motion, distribution, colors and globe are unchanged.

## Camera composition review — Earth viewed from space

This pass changes only the globe camera, surface appearance, lighting and background container. Optical rendering, fiber quantities/speeds, civil-time calculations and hover logic are unchanged.

- Camera framing now begins with the **sphere silhouette**, not the endpoint bounding box: 42° perspective FOV, target sphere diameter no more than 82% of container width and 88% of height. Camera distance uses the perspective projection of a sphere; globe geometry stays at its native scale.
- The container occupies the upper 68vh. A 4% vertical offset retains black space above and at the sides. Both prior gradient masks are overridden with `none`; no CSS transform or artificial bending is used.
- Camera latitude is offset 14° south of the route midpoint for a slightly oblique view over North America. Airport coordinates are unchanged. A horizon check may pull the camera farther back for other routes. Existing projected anchors follow the new camera normally.
- The two-tone silhouette texture is replaced with the Globe.GL/three-globe example Blue Marble surface: https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg. It is stored in assets/earth-blue-marble.jpg and embedded in js/earth-texture.js for offline use. Rendered saturation is 8%, brightness 68%; the optical canvas is unaffected by this styling.
- Fixed neutral ambient and upper-side directional illumination create sphere shading. A small neutral-gray atmospheric rim reinforces the outline. This is composition lighting, **not** a solar/day-night model. No extra weather or cloud meshes are added.
- Browser appearance is awaiting user review. Automated checks cover syntax, flight invariants and unchanged optical/time/interaction source files; they do not certify the visual match.

## Latest visual correction — airport-anchored light spectrum

- The globe is viewed northward across a cropped near surface, maintaining neutral charcoal colors. Its projected EWR/LAX coordinates now drive the light spectrum endpoints and the city-heading positions. The same mapping is recalculated on route or viewport changes.
- `FiberArc` stores these projected endpoints and defines the curve between them. The inspection guide is always a vertical dashed line; its center follows the curve, with no rotation.
- The lower information panel is hidden by default. Pointer proximity to the spectrum, or keyboard focus/tap, reveals the panel with a 320 ms fade and gentle 10 px upward transition. Leaving hides it. Pointer movement outside the curved band does not update/show information.
- Footer type uses Helvetica Neue / Helvetica / Arial, with restrained tracking, 1.4 heading leading and 1.7 description leading.
- Native curve rendering now uses short localized exposures, tapered bright nuclei, four layered widths, broad low-opacity bloom, and slow per-fiber intensity variation. The previous long fine-line appearance is replaced; no image strips are used. Quantity and movement rules remain unchanged.
- Phase 2 sunlight is still deferred. These code/geometry checks do not replace browser visual review.

## Current phase 1 — Globe.GL background and continuous curves

This section supersedes the earlier warped-map and strip-rendering notes below.

- `vendor/globe.gl.min.js` pins Globe.GL **2.46.2**, embedded in the same standalone index.html. It creates one real WebGL sphere. No CSS/SVG map deformation, cloud layers, atmosphere, auto-rotation, or blue color tint.
- `js/airport-coordinates.js` provides real airport latitude/longitude from the same airportsdata source as the timezone registry. `js/globe-view.js` computes a spherical midpoint and horizon-safe starting distance; `js/globe-background.js` adjusts distance to fit the two projected markers in the viewport. Call `flightGlobe.setFlight({departureAirport, arrivalAirport})` to change the globe route without recreating it. This controller affects only the globe; the host must separately update flight calculations/narrative for a full record change.
- The neutral charcoal equirectangular land texture is constructed once from Natural Earth and wrapped onto the **3D sphere**. Coastlines are quiet and borders/network overlays are omitted. The sphere is cropped by the background viewport, with a low vertical offset. Longer routes zoom out as needed; no single camera is hardcoded to the United States. Antipodal points necessarily lie near the limb; they cannot both be near the center of one hemisphere.
- Airport markers use actual coordinates. Existing large city headings retain the sketch layout and are not geographic map labels.
- Pointer tracking and orbit controls are disabled. Background rendering pauses after initialization and resumes briefly only after route/viewport/context changes. DPR is capped at 1.25; no continuous globe loop during fiber hover. The optical canvas uses a separate 1.5 DPR cap. WebGL failure hides the globe while leaving the optical UI running.
- Fibers now draw directly as continuous quadratic Bézier paths with tapered gradients and layered glow. **No image slicing, strip warping or repositioned image fragments.** The shared `FiberArc` geometry sets both the curve and the dashed guide's center/tangent. Warm palette, individual widths/lengths, narrative brightness, distribution and fixed movement speeds remain.
- Plane button uses the Lucide plane SVG; license in vendor/lucide.LICENSE. Pointer exit closes the ticket immediately (no pinned state or whole-screen hover retention). Keyboard focus/blur and touch toggle remain supported. Underlying animation is never paused by the ticket.
- Footer typography restores the smaller type sizes, tracking and leading. Activity and clocks update only with inspection/focus/tap, never as a running timer. They retain the most recently inspected position after pointer exit.
- Phase 2 is **not implemented**: no solar position, day/night terminator or twilight shading. Existing inspection results are exposed as `flightInspection = {progress, elapsedMinutes, utcMilliseconds}` for a later independent lighting controller. Geography/rendering does not recompute civil time or allocate fibers on mouse movement.

Validation: 15 automated checks cover flight math, fixed speeds, multiple-route horizon geometry and exact shared curve geometry. Actual WebGL browser appearance still requires visual review; the connected browser automation is unavailable in this session.

## Layout update — curved flight memory

- Same index.html, now matching the supplied two-view sketch: curved optical field and a quiet world silhouette in the upper two thirds; activity, elapsed duration and both city clocks below.
- Eva Li and an airplane button at upper left. Los Angeles stays left and New York stays right in both views. Hover/focus reveals flight details; click pins it, close/Escape dismisses it. The backdrop dims, with the light animation continuing underneath.
- Ticket: Spirit Airlines, EWR → LAX, seat 38C as drawn, May 2024, 5h 59m, departure 06:55 AM New York, arrival 09:54 AM Los Angeles, −3-hour civil-time difference. No invented flight number or travel day.
- Hover journey goes right to left, 00:00 → 05:59; clocks represent the same instant in both cities. Final New York time is 12:54.
- The optical field is rendered to a layer and warped into a continuous arc, including long trails. Texture, palette, six memory states and data-driven quantities stay intact. Fixed direction speeds remain 1.0× right / 0.8× left.
- World silhouette uses Natural Earth 1:110m land data (public domain): https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson. This is a stylized curved world presentation, not a geographically exact flight track or timezone boundary map. Network lines and country borders are omitted.
- Transparent Spirit vector wordmark: https://commons.wikimedia.org/wiki/File:Spirit_Airlines_logo.svg, recolored for the dark background. Source asset is assets/spirit-logo.svg; no rectangular image background.
- The airplane-window reference informs dimming and restrained typography; it is not used as a literal photo backdrop.

# Prototype 2 — Data-driven fiber quantities

## Current algorithm (supersedes earlier quantity and speed notes)

The renderer and optical design are preserved. `js/fiber-quantity.js` is a renderer-independent API; `js/airport-timezones.js` supplies 7,950 IATA → IANA mappings. `js/flight-data.js` holds the flight inputs and calculates the allocation before rendering. The standalone `index.html` embeds the same source files and runs without a server or external requests.

```js
const allocation = FiberQuantity.calculateFiberQuantities({
  departureAirport: 'EWR',
  arrivalAirport: 'LAX',
  departureLocal: '2024-05-01T06:55',
  arrivalLocal: '2024-05-01T09:54',
  flightDurationMinutes: 359
}, { totalFibers: 180 });
```

**Date provenance:** The user supplied 06:55 departure, 09:54 arrival and 359 minutes, and recalled May 2024. May 1 is an explicit calculation placeholder, not a verified trip date. Replace it with the actual date before treating this as a dated flight record. The layout and narrative clocks now use these confirmed times; May 1 remains only a calculation placeholder.

### Exact formula

```js
const elapsedWeight = flightDurationMinutes;
const timezoneWeight = Math.abs(arrivalUtcOffsetMinutes - departureUtcOffsetMinutes);
const totalWeight = elapsedWeight + timezoneWeight;
const elapsedRatio = elapsedWeight / totalWeight;
const timezoneRatio = timezoneWeight / totalWeight;
const elapsedCount = Math.round(totalFibers * elapsedRatio);
const timezoneCount = totalFibers - elapsedCount;
```

ELAPSED always moves screen-right. TIMEZONE moves left for a negative offset difference, right for a positive difference, and receives zero fibers when the difference is zero. Geographic direction never swaps categories. Counts always sum exactly to the configured total (default 180). Categories are evenly interleaved among existing seeded visual layers.

EWR → LAX example: 359 / 539 = 66.6048% → 120 ELAPSED; 180 / 539 = 33.3952% → 60 TIMEZONE. These percentages are weights; rounded counts are 66.6667% and 33.3333% of 180.

### Fixed speed policy

Screen-right = 1.0×, screen-left = 0.8×, with the existing 0.165 canvas-widths/second base unit. Actual translation speeds are therefore 0.165 and 0.132 canvas-widths/second. These are independent of flight data and category. Earlier random ±5% and sleep/wake *translation-speed* multipliers no longer apply under the latest specification. Brightness, width, texture, palette, drift and all other visual effects remain unchanged. Legacy random draws are retained solely to preserve seeded appearance. The existing CSS mirror remains in place; render-coordinate direction is inverted so the categories still move in the correct screen direction.

### Inputs, time zones and validation

- Inputs use airport IATA codes (case-insensitive), and local ISO `YYYY-MM-DDTHH:mm` date/times; no browser-local timezone parsing.
- Departure local date/time is required, plus either arrival local date/time or a positive whole-minute duration. Both timestamps are converted to UTC before subtraction. A supplied duration must match exactly when both timestamps exist; conflicting data throws instead of silently overriding.
- Duration-only input derives the arrival instant from departure UTC, then resolves the arrival airport offset at that instant.
- Date-specific offsets come from the runtime's IANA timezone data through `Intl.DateTimeFormat`. DST, fractional-hour offsets, overnight flights and date-line crossings are supported.
- Nonexistent spring-forward local times reject. Ambiguous fall-back times reject by default; specify `departureDisambiguation` / `arrivalDisambiguation` as `earlier` or `later` explicitly to choose an occurrence.
- Invalid dates, unknown airports, nonpositive durations, arrival before departure and invalid fiber totals reject. Total count is a nonnegative safe integer; zero is supported.
- `airportTimezones` may be supplied in the options to override/extend the airport registry. Keep the runtime timezone database current for changing civil-time rules. No solar-time calculation is introduced.

### Data provenance and maintenance

Airport mapping snapshot retrieved 2026-11-13 from https://github.com/mborsetti/airportsdata (airportsdata/airports.csv), using only IATA and tz columns. MIT license is preserved in `data/airports-license.txt`. This is an offline snapshot, not a live airport lookup; unknown/historical airport codes require an explicit registry update. It does not resolve metropolitan city codes as airports.

### Validation and build

```sh
node --test tests/fiber-quantity.test.cjs
python3 scripts/build-preview.py
```

Nine test cases cover the requested example, configurable totals, positive/zero shifts, winter offsets, DST transitions and ambiguity, fractional-hour offsets, date-line travel, input conflicts, and the mirrored renderer's actual counts and fixed translation speeds. The build script updates the same `index.html`; no new preview URL is required.

---

## Historical design record

The following notes preserve earlier design decisions. Quantity percentages, count, speed rules and sample input times below are historical and superseded by the current algorithm above.

# EVA · Personal flight archive

Prototype 2 / Part 01 — A six-hour memory of New York to Los Angeles.

## Run and maintain

Open `index.html` directly. It is self-contained: CSS and both scripts are embedded so a downloaded HTML still works. Keep using this same filename for every revision. The editable source lives in `css/style.css`, `js/light-field.js`, and `js/record.js`; synchronize the embedded copies after editing. No framework, dependencies, build service or external fonts are required. Suitable for GitHub Pages; no deployment has been performed.

## Established artistic style — preserve across future parts

The light field is the main artwork. UI must remain subordinate.

- Almost-black background, generous negative space and a horizontal concentration of light around the middle of the screen.
- Elongated optical exposures: bright, full centers, tapered ends, long fine tails and a soft outer halo. Mix very fine strands with broader luminous forms; never turn them into uniform solid cables.
- Palette follows the sky and light experienced during each flight. The current daytime EVA record uses warm-white, bright gold and amber, with restrained accent colors. Gold is not a universal palette: sunset, twilight and night will use their own observed colors. Do not arrange colors in rainbow order.
- Dense overlapping light layers with differences in length, width and intensity. Preserve detail instead of filling the entire band with featureless white.
- Continuous, smooth motion. No periodic jerks, speed pulses or sudden frame jumps. Subtle vertical drift and angle changes keep the field alive.
- 220 light layers; The underlying field has 60% forward and 40% reverse beams. Its westbound display is mirrored, so 60% now travel left and 40% right. Baseline forward/reverse speeds remain 0.165 and 0.060 canvas widths per second. Each beam receives one stable random multiplier from 0.95 to 1.05 (±5%).
- State changes should blend smoothly. The personal narrative may modulate opacity, width and speed while retaining the same underlying light material.
- UI uses Arial/Helvetica/system sans-serif, sentence/title-case labels (no all-caps), restrained spacing, small metadata and fine separators: a precise aerospace archive aesthetic, without NASA logos or implied affiliation.

### Reference interpretation

The user supplied blue/white examples for shape and optical material, and a warm multicolor image for palette. The local `reference.mp4` was decoded into sequential frames: elongated, tapered luminous forms cluster and overlap, with uneven bright cores and finer neighboring strands. It informs the material and hierarchy, not a claim that the animation duplicates the video exactly.

## Part 01: spatial memory, not a running timer

The display has no automatic elapsed-time counter or compressed-flight loop. Light animates continuously; position along the band represents the six-hour journey. Six equal invisible interactive regions lie between 8% and 92% of viewport width. Hover, keyboard focus, or tap reveals a dashed guide and a memory. The far right is departure (00:00), the far left reveals arrival (06:00).

| Hour | Reconstructed memory | Visual treatment |
| --- | --- | --- |
| 1 | Falling asleep | Dimmer, thinner, faster |
| 2 | Deep sleep | Lowest clarity; dim, fine and fast |
| 3 | Still asleep | Pale, thin; slight return of presence |
| 4 | Awake and eating | Brightest, broader, slower |
| 5 | Intermittent sleep and waking | Alternating visual clarity, intermediate intensity |
| 6 | Awake for arrival | Clearer, fuller; destination revealed on inspection |

The memory descriptions reconstruct the user's narrative, not measured sleep data. Speed encodes perceived time passing; it is not aircraft speed or the rate of a physical clock. Solar time is not implemented.

## Flight facts versus reconstruction

- User-provided recollection: EVA, Spirit Airlines, May 2024, New York area to Los Angeles, departure around six in the morning, roughly six hours, sleep / eating / fragmented waking.
- Historical route evidence supports Spirit (NK) on EWR–LAX in May 2024. EWR is Newark Liberty in New Jersey, serving the New York metropolitan area; do not label it JFK.
- Exact travel date, flight number, departure minute, actual touchdown and gate times have NOT been verified. The interface says “Memory reconstruction · times approximate.” No fictional flight number is presented as historical fact.
- The working example uses 06:00 EDT departure and six hours elapsed, yielding 09:00 PDT arrival / 12:00 EDT New York reference time. These are reconstruction values, not a verified 2024 flight schedule.
- “Six hours” is reasonable as an approximate gate-to-gate duration; published historical aggregates report a Spirit median of 6h09 scheduled, 5h57 actual gate-to-gate and 5h27 airborne over 2023–2025. Those aggregates do not verify EVA's flight.
- Both clocks in the hover panel describe the same instant in New York and Los Angeles respectively. New York reference is a conceptual body-clock proxy, not a measured physiological clock. The Los Angeles clock is NOT the current time directly beneath the aircraft.
- EDT → CDT → MDT → PDT is a schematic westward sequence. Hour divisions are NOT verified geographic time-zone crossings; a flight track and date would be needed for that.

## Research sources

- May 2024 route table includes NK: https://plainflights.com/route/ewr-lax
- Historical duration aggregates: https://www.delayguard.ai/routes/ewr-to-lax
- Initial Chapter 11 filing, 18 November 2024: https://www.sec.gov/Archives/edgar/data/1498710/000162828026018265/R11.htm
- Spirit ceased operations / cancelled all flights on 2 May 2026: https://www.sec.gov/Archives/edgar/data/1498710/000095010326006723/dp246246_ex9901.htm

Bankruptcy restructuring in 2024 and cessation of operations in 2026 are distinct events. Neither prevents a May 2024 travel memory.

## Interaction and access

Six keyboard-focusable regions; hover, focus or tap to inspect. No visible pause button. Space toggles animation when focus is not on a button. Respect reduced-motion preferences and stop rendering while the page is hidden. Mobile UI wraps and the clock panel stacks. No flashing effects.

## Next parts

Reuse this artistic vocabulary and preserve this README when adding other flights, a genuine dated itinerary, solar-time mapping, a flight track, or further personal records. Replace reconstruction values only with verified travel details; do not invent historical evidence.

## Design strategy and future flight palettes

See [docs/design-strategy.md](docs/design-strategy.md) for the current design principles: preserve optical form and continuous motion; derive color from the observed daylight / sunset / night along the journey; separately encode subjective perception with clarity, width, intensity and speed. Civil clock changes do not by themselves change sky colors. Future route examples are illustrative until verified.

## Background route map

A faint simplified contiguous-US map sits beneath the transparent light canvas. Hover/focus/tap progress reveals the active schematic time-zone region, previously travelled regions, the completed route and position marker. EWR appears east/right and LAX west/left; the narrative timeline is now right-to-left, matching westbound travel. Six memory hours and four time-zone regions are separate systems. Zone strips are illustrative, not exact civil boundaries, and the curved route is not a verified flight track. Route endpoints are centralized in `flightMapConfig` in `js/record.js`; `data/route-map.json` documents the geometry. Future international records require a corresponding geographic extent and region geometry, not just renamed labels.

## Current layout update — westbound mirror

The light canvas is mirrored with scaleX(-1); its material, memory order, palette and speed magnitudes are unchanged. Inspection progress is 1 minus horizontal screen fraction; invisible buttons run right-to-left. Flight Duration counts continuously from 00:00 at the right to 06:00 at the left. New York is right; Los Angeles is left. Hover labels are New York Time Zone / Los Angeles Time Zone.

The map uses a subdued orthographic-style curved projection centered at 98°W, 36°N. The existing geographic silhouette and time-zone meridian strips remain schematic, but are dark charcoal with low-contrast curvature/grid lines; no bright flat US outline.

Removed visible footer, reconstruction note, pause button, hover instruction, header divider, archive number, airport codes, city sublines and all-caps styling. Their provenance details remain documented here. Header now shows Eva and flight details: Spirit Airlines, New York → Los Angeles, May 2024, six hours, 06:00 → 09:00. Exact day and flight schedule are still unverified.

## Projection and optical fidelity — November 13

- Geography: `AirportCoordinates` is the unmodified airport data. Time and quantity calculations are unchanged (EWR–LAX: 120 right / 60 left; fixed 1.0 / 0.8 speeds).
- Framing: `horizon-framing.js` sets the sphere's projected radius to 70% of the previous radius, through the camera FOV and view offset. Narrow windows use a longer camera distance to fit both real airport projections, while retaining that projected sphere size and the offscreen center.
- Projection: `flightGlobe` publishes `airportProjection` with separate geographic, screen and visibility fields. White endpoint dots use those screen coordinates directly. Static routes pass the valid projections into `FiberArc`; labels apply independent offsets and edge clamping. Long-route scrubbing retains its stable timeline.
- Appearance: nearly black ocean, slightly lighter land, fine coastline, clearer country borders and subdued administrative boundaries. No 3D point cylinders or scrub-position bumps.
- Boundaries: Natural Earth public-domain 10m `admin_1_states_provinces_lines` (10,179 source features; 194 country/territory groups), simplified offline with RDP tolerance 0.06 degrees and three decimal places. USA, China and Italy are present. This is cartographic coverage, **not a guarantee of complete/current administrative coverage worldwide**; Natural Earth can include differing administrative levels by country. Country boundaries use Natural Earth 110m `admin_0_boundary_lines_land`; coastlines use the existing land dataset. Data is bundled for offline preview; regional chunks are parsed once when their hemisphere is requested and cached, never reparsed on each scrub.
- Fiber rendering: native device pixel ratio, no shadow blur, shorter independent bright streaks, thinner crisp cores, wider lane separation and restrained bloom. Count, category, travel integration, speed and color palette are preserved.
- Responsive support starts at 560 × 500. Smaller viewports show the size notice. Target checks: 1440 × 900, 1024 × 768 and 600 × 768.
- Validation limitation: automated numerical/source checks are available; this environment has no connected browser automation, so the updated rendered appearance has **not** been visually verified in those three browser sizes.

Sources: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson — Natural Earth public domain, https://www.naturalearthdata.com/about/terms-of-use/
