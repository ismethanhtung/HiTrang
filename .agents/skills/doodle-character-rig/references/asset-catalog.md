# HiTrang Doodle Asset Catalog

Keep this catalog in sync whenever adding new options to `src/lib/doodleRig.ts`, `src/components/DoodleCharacter.tsx`, or standalone doodle widgets.

## 1. `<DoodleCharacter />` Composable Parts

### Hair (`DoodleHair`)
| ID | Description | Layering Notes |
| --- | --- | --- |
| `ponytail` | Side flowing ponytail + parted bangs | Back ponytail + front bangs |
| `twin-pigtails` | Two low swinging pigtails + parted bangs | Back pigtails + front bangs |
| `bob` | Flared shoulder-length bob + parted bangs | Hides ears (`hideEars = true`) |
| `spiky` | Wild spiky hair crown | Front spiky crown |
| `curly-cloud` | Fluffy cloud-like curly halo | Hides ears (`hideEars = true`) |
| `wavy` | Soft wavy shoulder-length hair + parted bangs | Hides ears (`hideEars = true`) |
| `tufts` | 3 cute minimalist stickman tufts on crown | Front tufts |

### Expressions (`DoodleExpression`)
- `happy` — bright dot eyes + warm smile (blinks naturally)
- `excited` — `> <` eyes + wide smile
- `closed-smile` — peaceful curved closed eyes + smile
- `wink` — left eye open, right eye winking + smile
- `surprised` — dot eyes + oval `o` mouth
- `thinking` — dot eyes + slight crooked pensive mouth

### Headwear (`DoodleHeadwear`)
- `none` — no headwear
- `crown` — golden 3-point crown
- `beanie` — knit beanie with pom-pom (matches `outfitColor`)
- `cap` — backwards baseball cap (matches `outfitColor`)
- `headband` — curved headband (matches `outfitColor`)
- `grad-cap` — dark sage academic graduation mortarboard with yellow tassel

### Outfits (`DoodleOutfit`)
- `dress` — classic A-line dress with subtle hem line
- `shorts` — shirt + shorts combo with waist seam
- `romper` — buttoned romper with 2 round buttons
- `tutu` — fitted bodice + wide fluffy ballet tutu
- `blouse-skirt` — white collared blouse with coral bow tie + pleated skirt (Cô giáo style)

### Hand Props (`DoodleProp`) — Locked to `handR`
- `none` — empty hand
- `candy` — pink-and-white swirl lollipop 🍭
- `pointer` — coral wooden teacher pointer stick
- `book` — sage math textbook
- `chalk` — yellow chalk stick
- `balloon` — floating pastel pink balloon on string
- `star-wand` — golden star wand

### Motions (`DoodleMotion`)
- `idle` — gentle breathing sway
- `walk` — rhythmic opposite arm/leg walking gait with bounce
- `wave` — right arm raised high waving hello
- `jump` — crouch-and-airborne joyful star jump
- `dance` — energetic hip sway, leaning torso, alternating leg kicks
- `cheer` — both arms raised high bouncing excitedly

## 2. Standalone Playground Widgets (Mounted on `/oil-test`)
- `src/components/OilMotionTestPage.tsx` — Playground route (`/oil-test`) + cursor-tracking Cô giáo Stickman & 2.5D Collie dog
- `src/components/DoodleCharacterStudio.tsx` — Live mix-and-match character builder + FK skeleton debugger + JSX copy
- `src/components/DoodleChildrenAssets.tsx` — 16 pre-rigged themed children poses gallery
- `src/components/ClassmatesEyesWidget.tsx` — 6 stickman classmates in yellow 3×2 laptop grid with independent cursor-tracking eyes
- `src/components/StickmanRoomWidget.tsx` — 1-point perspective 3D parallax stickman classroom with parabolic paper-tossing physics
- `src/components/StickmanClassQnaWidget.tsx` — 6-character interactive classroom Q&A scene
- `src/components/DeskDoodlesWidget.tsx` — 8 continuously animated desk buddies (reading/flipping book, typing, calling, tired, surprised)
