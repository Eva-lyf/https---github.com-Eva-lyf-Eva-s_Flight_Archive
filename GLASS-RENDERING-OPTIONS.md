# Glass rendering: implementation and alternatives

The current experiment adds screen-space refraction of the existing solar light field through curved glass strips, with dark seams and sharp reflected edges. It is a Canvas 2D approximation, not physically based three-dimensional glass. It preserves existing flight, solar, activity, velocity and strand-count data. Actual browser appearance and frame rate remain unverified.

Previous renderer backup: time-at-altitude/archive-before-refraction/app.js

## Recommended next implementation
Keep the existing HTML interface and flight calculations. Replace only the visual renderer with Three.js and refractive ribbon meshes, environment lighting driven by the existing solar state, thickness and index of refraction, restrained dispersion, and selective bloom. JSX is optional UI syntax, not a rendering/material technology. Validate a single glass ribbon against the reference before extending it across the screen.

## Verified public source examples

1. Three.js physical transmission example (plain HTML/JavaScript)
Source: https://github.com/mrdoob/three.js/blob/dev/examples/webgl_materials_physical_transmission.html
Demo: https://threejs.org/examples/webgl_materials_physical_transmission.html
Uses transmission, roughness, index of refraction, thickness and environment lighting. The geometry is a material demonstration, not the target ribbon composition.

2. drei-vanilla MeshTransmissionMaterial (no React required)
https://github.com/pmndrs/drei-vanilla/blob/main/src/materials/MeshTransmissionMaterial.ts
Extends Three.js MeshPhysicalMaterial with buffer sampling, chromatic aberration, thickness, distortion and anisotropic blur. Best candidate to investigate for this existing plain-JavaScript project.

3. React Three Fiber / Drei option
https://github.com/pmndrs/drei/blob/master/src/core/MeshTransmissionMaterial.tsx
Similar optical material packaged for React. Choosing JSX alone does not create glass; the shader, geometry and environment do. Migrating the entire interface is unnecessary for this project.

These are material building blocks, not ready-made replicas of the supplied reference. No external code has been copied into this experiment. If adopting them, retain their licenses and verify dependency versions and browser performance.
