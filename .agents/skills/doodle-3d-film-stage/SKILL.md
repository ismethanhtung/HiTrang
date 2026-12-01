---
name: doodle-3d-film-stage
description: >-
  Use whenever building multi-angle 3D-in-2D SVG short films, cinematic
  classroom scenes, camera rigs (wide, over-the-shoulder, dolly, bird's-eye,
  free 3D orbit), depth-sorted 3D props (desks, chalkboards, windows with
  outdoor trees & flowers), waypoint character choreography, or interactive
  film timelines in HiTrang. Pairs with doodle-character-rig for FK-locked limbs.
---

# HiTrang 3D-in-2D Doodle Film Stage Skill

This skill governs how to direct, project, and animate **multi-angle 3D-in-2D short films** using pure SVG + TypeScript 3D math without requiring heavy WebGL/Three.js bundles.

---

## 1. Core 3D-in-2D Projection Architecture (`src/lib/classroom3d.ts`)

1. **World Coordinate System (`Vec3`):**
   - `X`: Left (`-5.2`) to Right (`+5.2`). Left wall holds windows looking out at trees & flowers (`x = -5.2`).
   - `Y`: Vertical height (`0` = floor, `3.8` = ceiling).
   - `Z`: Front-to-back depth (`-4.8` = chalkboard front wall, `+6.2` = back of classroom).
2. **Perspective Camera & Near-Plane Clipping (`project3D`, `projectQuad`):**
   - Computes orthonormal basis `(right, up, forward)` from `cam.pos` → `cam.target`.
   - Uses Sutherland-Hodgman near-plane clipping (`camZ >= 0.25`) on all polygons (floor, 4 walls, chalkboard, windows) so surfaces NEVER vanish or invert during 360° orbit.
   - All 4 walls use backface culling so whichever wall sits between the camera and the room automatically hides.
3. **Painter's Algorithm Depth Sorting & Torso-Center Depth (Mandatory):**
   - Every 3D prop computes its live depth from its **torso/center** (never floor `y = 0`) so characters seated behind desks never vanish when orbiting close.
   - All renderables are sorted descending (`b.depth - a.depth`) every frame.
4. **True 3D View-Angle Character Heads (`computeCharacterView`):**
   - Every character has a 3D facing vector on the XZ plane (`{ x: 0, z: -1 }` for students facing the board; live velocity/handing vector for the teacher).
   - `frontDot < -0.22` → **Back of head** (full hair silhouette, ZERO face!).
   - `-0.22 <= frontDot < 0.25` → **3/4 Side profile** (single profile eye).
   - `frontDot >= 0.25` → **Front view** (full face with subtle horizontal 3D turn shift).
5. **3D Plane Affine Mapping for Wall/Board Text (`computePlaneAffineMatrix`):**
   - NEVER place flat 2D `<text>` on a 3D wall/chalkboard. Always project 3 world corners `(topLeft, topRight, bottomLeft)` into an SVG `matrix(a, b, c, d, e, f)` and clip to the projected board polygon so text physically skews and foreshortens on the 3D surface.

---

## 2. Cinematic Camera & Free Orbit System (`solveCamera3D`)

- **5 Named Shot Presets + `auto` Director Mode:**
  1. `auto` — 24-second 5-shot choreographed film (Wide Push-In → Window Side Dolly → Teacher Aisle Tracking → Bird's-Eye Patrol → Warm Student Finale).
  2. `wide` — Wide establishing classroom view.
  3. `teacher-ots` — Live tracking shot following `teacher.pos`.
  4. `window-side` — Side dolly framing outdoor trees, blooming flowers, sunlight beams, and students.
  5. `student-close` — Low-angle close-up near student desks.
  6. `top-down` — Bird's-eye overhead 3D floorplan view.
- **Free 3D Orbit Drag:**
  - Dragging horizontally/vertically on the stage adjusts `(orbitYawDeg, orbitPitchDeg)` spherically around `camera.target`, letting the user inspect the 3D classroom from any custom angle (with a 1-click Reset button).

---

## 3. Character Choreography & FK Integrity

- **Teacher Waypoint Path (`solveTeacherAtTime`):**
  - Smoothstep interpolation across timed 3D waypoints `(t, x, z)` from Teacher's Desk → Center Aisle (pausing at each of the 5 rows to toss exam papers) → Back-Right Patrol → Chalkboard.
  - Uses 2D Forward Kinematics walking gait (`pelvis → hip → knee → foot`, `shoulder → elbow → hand`) scaled by `projected.scale` so limbs NEVER detach at any camera zoom.
- **10 Distinct Students (`TEN_STUDENTS`):**
  - Arranged in `2 columns × 5 rows` with individual hairstyles, organic Bezier heads (never `<circle>`), shirt colors, `receiveTime`, and optional `standWindow: [startSec, endSec]`.
  - Students smoothly **stand up & sit back down** (`standFactor` via `smoothstep`) to receive exams or ask questions, lean forward writing once their paper lands, and pop reaction bubbles.
- **Parabolic Flying Exam Papers:**
  - During `[receiveTime - 0.52, receiveTime]`, a 3D paper quad interpolates from `teacher.hand` to `student.deskTop` with a parabolic `Y` arc (`+ Math.sin(u * Math.PI) * 0.65`) and gentle tumble.

---

## 4. Environment & Living Details

- **Outdoor Garden Through Side Windows (`x = -5.2`):**
  - Multi-layered sky, drifting clouds, swaying trees, and colorful flowers rendered behind the window frame (`clipPath`), plus diagonal sunlight beams projected onto the classroom floor.
- **Classroom Props:**
  - Wooden floorboard perspective grid, framed green chalkboard with live math formulas, ticking wall clock, motto poster, and Teacher's Desk with exam stack, pen cup, and flower vase.

---

## 5. Extending This Film Engine
1. Add new camera presets in `CAMERA_PRESETS` and `solveCamera3D` (`src/lib/classroom3d.ts`).
2. Add new story beats by extending `TEACHER_PATH`, `TEN_STUDENTS[i].standWindow`, or adding new 3D world props into the depth-sorted `renderables` array in `src/components/ClassroomFilmStage.tsx`.
3. Update both this `SKILL.md` and `src/version.ts` whenever new film capabilities are added.
