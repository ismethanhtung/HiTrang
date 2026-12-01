# 2D Forward Kinematics (FK) Rig Specification

## 1. Coordinate Space
- Character local SVG viewBox: `-76 -78 152 175`.
- Ground plane: `y = 66`.
- Neutral pelvis root: `(0, 26)`.
- Angles in degrees: `0° = right (+x)`, `90° = down (+y)`, `-90° = up (-y)`, `180° = left (-x)`.

## 2. Bone Hierarchy & Exact Lengths (`src/lib/doodleRig.ts`)
```text
pelvis (rootX, rootY)
 ├── spine (len = 30, angle = -90 + torsoLean) ──► neck ──► head (rot = torsoLean*0.6 + headTilt)
 │     └── chestCenter (dist = 25 up spine)
 │           ├── shoulderL (perpLeft * 10.5) ──► upperArmL (15) ──► elbowL ──► forearmL (14) ──► handL
 │           └── shoulderR (perpRight * 10.5) ──► upperArmR (15) ──► elbowR ──► forearmR (14) ──► handR ──► HandProp
 ├── hipL (perpLeft * 7.5) ──► thighL (17) ──► kneeL ──► calfL (16) ──► footL ──► OrganicShoe
 └── hipR (perpRight * 7.5) ──► thighR (17) ──► kneeR ──► calfR (16) ──► footR ──► OrganicShoe
```

## 3. Mathematical Guarantee Against Detachment
Every child joint position is computed strictly as:
```ts
function fk(origin: Vec2, length: number, angleDeg: number): Vec2 {
  const rad = angleDeg * (Math.PI / 180);
  return {
    x: origin.x + Math.cos(rad) * length,
    y: origin.y + Math.sin(rad) * length,
  };
}
```
- **Why limbs never detach:**
  1. `shoulderL/R` and `hipL/R` are derived from the rotated spine vector, sitting strictly inside the torso's outline (`±10.5` vs torso half-width `11–13`, and `±7.5` vs hip half-width `14–18`).
  2. Each limb is drawn as a single continuous quadratic Bezier `M parent Q midJoint endJoint` with `strokeLinecap="round"`.
  3. The torso `<g transform="translate(pelvis) rotate(torsoAngleDeg)">` renders **above** the legs and back arm, visually sealing the sockets with zero seam gaps.
  4. Hand props (`HandProp`) are positioned via `translate(handR.x, handR.y)` and rendered right under `OrganicHand` so the palm always grips the prop's handle at `(0, 0)`.

## 4. Verification Checklist
Before shipping any new motion or part:
- [ ] Toggle `showSkeleton={true}` on `/oil-test` — all green joint dots stay locked on red bone endpoints.
- [ ] Check `walk`, `jump`, `dance`, `wave`, `cheer` — no seam gaps at shoulders, hips, or neck.
- [ ] Verify prop (`candy`, `pointer`, `book`, `balloon`, etc.) stays centered in `handR` at full extension.
- [ ] Check both Light Mode (`Flat Sage-White`) and Dark Mode (`Midnight Steel Navy`).
