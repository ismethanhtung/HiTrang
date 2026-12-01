---
name: doodle-character-rig
description: >-
  Use whenever creating, customizing, animating, or extending hand-drawn doodle
  characters, stickman teachers/students, outfits, hairstyles, headwear, props,
  or interactive SVG classroom scenes in HiTrang. Enforces 2D Forward Kinematics
  (FK) skeletal joint locking so limbs, heads, and hand-held props NEVER detach
  during animation, organic Bezier head silhouettes (no geometric circles/ellipses),
  and modular asset composition. Also governs co-evolving skills alongside new asset sets.
---

# HiTrang Doodle Character Rig & Asset System

This skill defines the engineering and artistic standard for all hand-drawn doodle characters and animated SVG assets in **HiTrang**.

---

## 1. Non-Negotiable Core Rules (Hard Invariants)

1. **Zero Limb Detachment (2D Forward Kinematics Mandatory):**
   - **NEVER** animate limbs independently with loose CSS `rotate`/`translate` hoping they stay attached to a torso.
   - **ALWAYS** compute every joint position from its parent joint via the 2D Forward Kinematics solver in `src/lib/doodleRig.ts` (`solveDoodleSkeleton`):
     - `pelvis` → `neck` (spine bone)
     - `pelvis` + `spineAngle` → `shoulderL/R` & `hipL/R` sockets (locked inside the torso boundary)
     - `shoulder` → `elbow` → `hand` → `prop` (2-bone arm chain + prop strictly anchored at `hand`)
     - `hip` → `knee` → `foot` (2-bone leg chain + shoe strictly anchored at `foot`)
     - `neck` → `head` → `hair` / `headwear` / `glasses` (all grouped inside `translate(neck.x, neck.y) rotate(headAngle)`)
   - Because child joints are mathematically derived from parent endpoints (`end = start + [cos θ, sin θ] * length`), **even extreme or buggy angle inputs can NEVER detach a limb, head, shoe, or hand-held prop**.
   - See full math & socket geometry in [references/fk-rig-spec.md](./references/fk-rig-spec.md).

2. **Organic Hand-Drawn Silhouettes (NO Geometric Shortcuts for Heads/Hands/Shoes):**
   - **NEVER** draw character heads using `<circle>` or `<ellipse>`.
   - **ALWAYS** use organic cubic Bezier `<path>` contours (slightly fuller cheeks, soft irregular chin/crown, integrated ear bumps) matching the HiTrang Note / Sketchbook aesthetic.
   - Limbs use double-line hollow cartoon tubes (`outerWidth: 5.2–5.6` in `var(--text-primary)` + `innerWidth: 2.1–2.3` in `var(--bg-card)`), rendered as quadratic Bezier curves `M shoulder Q elbow hand`.

3. **Composable Modular Architecture (`<DoodleCharacter />`):**
   - Never hardcode one-off characters when a composable variant works. Use `<DoodleCharacter />` (`src/components/DoodleCharacter.tsx`) with declarative props:
     - `hair`, `expression`, `headwear`, `outfit`, `outfitColor`, `prop`, `glasses`, `motion`, `headVariant`, `size`, `showSkeleton`, `paused`.
   - Always support **Light Mode** (`Flat Sage-White`) and **Dark Mode** (`Midnight Steel Navy`) via CSS variables (`var(--text-primary)`, `var(--bg-card)`, `var(--bg-base)`, `var(--note-coral)`, etc.) — never hardcode dark-only black `#000` ink.
   - Respect `prefers-reduced-motion: reduce`.

4. **Skill & Asset Co-Evolution Rule:**
   - Every time a new part (hair, headwear, outfit, prop, expression, motion) is added to `doodleRig.ts` / `DoodleCharacter.tsx`, **immediately update**:
     1. `src/components/DoodleCharacterStudio.tsx` (so it can be tested live on `/oil-test`)
     2. `references/asset-catalog.md` in this skill (so future agents know the exact prop names and IDs)
   - If an entirely new visual asset family or animation paradigm is introduced (e.g., chalkboard math diagrams, isometric 3D props, physics scenes), **create a separate dedicated skill** under `.agents/skills/<new-asset-skill>/SKILL.md` rather than bloating this skill.

---

## 2. Standard Workflow: Adding a New Character Asset or Feature

### A. Composing a Character for Any Page
1. Check existing options in [references/asset-catalog.md](./references/asset-catalog.md).
2. Import and mount `<DoodleCharacter />`:
   ```tsx
   import DoodleCharacter from "./DoodleCharacter";

   <DoodleCharacter
     hair="ponytail"
     headwear="crown"
     expression="happy"
     outfit="dress"
     outfitColor="#FCD22D"
     prop="candy"
     motion="walk"
     size={180}
   />
   ```

### B. Adding a New Part (e.g., New Hair, Headwear, Prop, Outfit, or Motion)
1. **Types & Solver (`src/lib/doodleRig.ts`):**
   - Add the new union member (`DoodleHair`, `DoodleHeadwear`, `DoodleOutfit`, `DoodleProp`, `DoodleExpression`, or `DoodleMotion`).
   - If adding a `DoodleMotion`, add its kinematic angle function inside `solveDoodleSkeleton(motion, t)` using continuous periodic functions (`Math.sin`, `Math.cos`) so loops are seamless.
2. **Renderer (`src/components/DoodleCharacter.tsx`):**
   - Render the new part in the correct **z-order layer**:
     1. Ground shadow
     2. Legs (`hip` → `knee` → `foot` + `OrganicShoe`)
     3. Back arm (`shoulderL` → `elbowL` → `handL` + `OrganicHand`)
     4. Torso / Outfit (anchored at `pelvis`, covers shoulder & hip sockets by ≥2px)
     5. Front arm (`shoulderR` → `elbowR` → `handR`) + `HandProp` (anchored at `handR`) + `OrganicHand`
     6. Head group (anchored at `neck`): Back hair → Ears → Organic Bezier head → Front bangs → Glasses → Expression (with blink) → Headwear
     7. Optional FK skeleton debug overlay (`showSkeleton`)
3. **Live Verification (`/oil-test`):**
   - Add the new option to `src/components/DoodleCharacterStudio.tsx`.
   - Enable **`Soi khớp xương FK`** (`showSkeleton={true}`) and cycle through **all motions** (`idle`, `walk`, `wave`, `jump`, `dance`, `cheer`) to verify 0% detachment and clean z-ordering.
4. **Update Skill & Version:**
   - Document the new option in [references/asset-catalog.md](./references/asset-catalog.md).
   - Bump `FRONTEND_VERSION` in `src/version.ts` and run `npm run lint && npm run build`.
