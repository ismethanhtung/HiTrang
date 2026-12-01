export interface Vec2 {
    x: number;
    y: number;
}

export type DoodleMotion =
    | "idle"
    | "walk"
    | "wave"
    | "jump"
    | "dance"
    | "cheer";

export type DoodleHair =
    | "ponytail"
    | "twin-pigtails"
    | "bob"
    | "spiky"
    | "curly-cloud"
    | "wavy"
    | "tufts";

export type DoodleExpression =
    | "happy"
    | "excited"
    | "closed-smile"
    | "surprised"
    | "thinking"
    | "wink";

export type DoodleHeadwear =
    | "none"
    | "crown"
    | "beanie"
    | "cap"
    | "headband"
    | "grad-cap";

export type DoodleOutfit =
    | "dress"
    | "shorts"
    | "romper"
    | "tutu"
    | "blouse-skirt";

export type DoodleProp =
    | "none"
    | "candy"
    | "pointer"
    | "book"
    | "chalk"
    | "balloon"
    | "star-wand";

export interface SkeletonPose {
    pelvis: Vec2;
    torsoAngleDeg: number;
    neck: Vec2;
    headAngleDeg: number;

    shoulderL: Vec2;
    elbowL: Vec2;
    handL: Vec2;
    handLAngleDeg: number;

    shoulderR: Vec2;
    elbowR: Vec2;
    handR: Vec2;
    handRAngleDeg: number;

    hipL: Vec2;
    kneeL: Vec2;
    footL: Vec2;

    hipR: Vec2;
    kneeR: Vec2;
    footR: Vec2;
}

const DEG2RAD = Math.PI / 180;

/**
 * Pure 2D Forward Kinematics step:
 * Guarantees the child joint is ALWAYS at exact distance `length` from `origin`.
 */
function fk(origin: Vec2, length: number, angleDeg: number): Vec2 {
    const rad = angleDeg * DEG2RAD;
    return {
        x: origin.x + Math.cos(rad) * length,
        y: origin.y + Math.sin(rad) * length,
    };
}

/**
 * Computes a mathematically locked 2D skeleton pose at time `t` (seconds)
 * for any motion preset. Because every bone's start is its parent's computed
 * endpoint, NO limb, head, or hand-held prop can EVER detach from the body.
 */
export function solveDoodleSkeleton(
    motion: DoodleMotion,
    t: number,
): SkeletonPose {
    // Base anatomical constants (in 160x200 character local space, pelvis near (0, 26))
    const spineLen = 30;
    const shoulderOffsetY = 25; // distance up spine from pelvis
    const shoulderHalfWidth = 10.5;
    const hipHalfWidth = 7.5;

    const upperArmLen = 15;
    const forearmLen = 14;
    const thighLen = 17;
    const calfLen = 16;

    // Default pose angles (0 deg = right, 90 deg = down, -90 deg = up, 180 deg = left)
    let pelvisX = 0;
    let pelvisY = 26;
    let torsoLean = 0; // degrees from vertical (-90)
    let headTilt = 0;

    let shL = 135; // left arm pointing down-left
    let elL = -15; // forearm bend
    let shR = 45; // right arm pointing down-right
    let elR = 15;

    let hpL = 96; // left leg pointing down
    let knL = 4;
    let hpR = 84; // right leg pointing down
    let knR = -4;

    if (motion === "idle") {
        const s = Math.sin(t * 2.4);
        pelvisY = 26 + s * 1.4;
        torsoLean = Math.sin(t * 1.4) * 2.5;
        headTilt = Math.sin(t * 1.6 + 0.5) * 4;
        shL = 132 + s * 5;
        elL = -18 + s * 4;
        shR = 42 - s * 5;
        elR = -22 - s * 4;
        hpL = 95;
        knL = 3;
        hpR = 85;
        knR = -3;
    } else if (motion === "walk") {
        const w = t * 5.2;
        const swing = Math.sin(w);
        const bounce = Math.abs(Math.cos(w));
        pelvisY = 26 - bounce * 4.5;
        pelvisX = Math.sin(w) * 1.5;
        torsoLean = 5 + Math.sin(w * 2) * 2;
        headTilt = -3 + Math.sin(w) * 4;

        // Opposite arm/leg walking gait
        hpL = 90 + swing * 26;
        knL = swing < 0 ? -swing * 28 : 6;
        hpR = 90 - swing * 26;
        knR = swing > 0 ? swing * 28 : 6;

        shL = 115 - swing * 28;
        elL = -22 - Math.max(0, -swing) * 16;
        // Right arm holds prop gently forward while walking
        shR = 52 + swing * 18;
        elR = -36 - Math.max(0, swing) * 12;
    } else if (motion === "wave") {
        const s = Math.sin(t * 6.5);
        pelvisY = 26 + Math.sin(t * 3.2) * 1.6;
        torsoLean = -4 + Math.sin(t * 2.2) * 2.5;
        headTilt = 5 + Math.sin(t * 3.2) * 4;

        shL = 138 + Math.sin(t * 2.2) * 5;
        elL = -16;
        // Right arm raised high waving hello!
        shR = -48 + s * 14;
        elR = -42 + s * 22;

        hpL = 96;
        knL = 4;
        hpR = 82;
        knR = -4;
    } else if (motion === "jump") {
        const phase = (t * 2.4) % (Math.PI * 2);
        const rawJump = Math.sin(phase);
        const airborne = Math.max(0, rawJump);
        const crouch = Math.min(0, rawJump);

        pelvisY = 26 - airborne * 18 - crouch * 4;
        torsoLean = Math.sin(phase) * 4;
        headTilt = -airborne * 6;

        // Arms fly up on jump
        shL = 140 + airborne * 78;
        elL = -18 + airborne * 14;
        shR = 40 - airborne * 78;
        elR = 18 - airborne * 14;

        // Legs splay happily mid-air, bend slightly on crouch
        hpL = 95 + airborne * 24 - crouch * 8;
        knL = -crouch * 26 + airborne * 10;
        hpR = 85 - airborne * 24 + crouch * 8;
        knR = crouch * 26 - airborne * 10;
    } else if (motion === "dance") {
        const d = t * 4.4;
        const sway = Math.sin(d);
        pelvisX = sway * 5;
        pelvisY = 26 - Math.abs(Math.cos(d)) * 4;
        torsoLean = sway * 11;
        headTilt = -sway * 9;

        shL = 165 + Math.sin(d + 0.6) * 34;
        elL = -35 + Math.cos(d) * 22;
        shR = 15 - Math.sin(d + 0.6) * 34;
        elR = -35 - Math.cos(d) * 22;

        hpL = 96 + Math.max(0, sway) * 26;
        knL = Math.max(0, sway) * 22;
        hpR = 84 - Math.max(0, -sway) * 26;
        knR = -Math.max(0, -sway) * 22;
    } else if (motion === "cheer") {
        const c = Math.sin(t * 7.2);
        pelvisY = 26 - Math.abs(c) * 6;
        torsoLean = Math.sin(t * 3.6) * 4;
        headTilt = Math.sin(t * 3.6) * 5;

        shL = 225 + c * 16;
        elL = 15 + c * 10;
        shR = -45 - c * 16;
        elR = -15 - c * 10;

        hpL = 102 + Math.abs(c) * 6;
        knL = 4;
        hpR = 78 - Math.abs(c) * 6;
        knR = -4;
    }

    const pelvis: Vec2 = { x: pelvisX, y: pelvisY };
    const spineAngle = -90 + torsoLean;
    const neck = fk(pelvis, spineLen, spineAngle);

    // Compute shoulder & hip sockets strictly along the rotated torso frame
    const chestCenter = fk(pelvis, shoulderOffsetY, spineAngle);
    const perpRightRad = (spineAngle + 90) * DEG2RAD;
    const perpLeftRad = (spineAngle - 90) * DEG2RAD;

    const shoulderL: Vec2 = {
        x: chestCenter.x + Math.cos(perpLeftRad) * shoulderHalfWidth,
        y: chestCenter.y + Math.sin(perpLeftRad) * shoulderHalfWidth,
    };
    const shoulderR: Vec2 = {
        x: chestCenter.x + Math.cos(perpRightRad) * shoulderHalfWidth,
        y: chestCenter.y + Math.sin(perpRightRad) * shoulderHalfWidth,
    };

    const hipL: Vec2 = {
        x: pelvis.x + Math.cos(perpLeftRad) * hipHalfWidth,
        y: pelvis.y + Math.sin(perpLeftRad) * hipHalfWidth,
    };
    const hipR: Vec2 = {
        x: pelvis.x + Math.cos(perpRightRad) * hipHalfWidth,
        y: pelvis.y + Math.sin(perpRightRad) * hipHalfWidth,
    };

    // Solve 2-bone arm chains
    const elbowL = fk(shoulderL, upperArmLen, shL + torsoLean);
    const handLAngleDeg = shL + torsoLean + elL;
    const handL = fk(elbowL, forearmLen, handLAngleDeg);

    const elbowR = fk(shoulderR, upperArmLen, shR + torsoLean);
    const handRAngleDeg = shR + torsoLean + elR;
    const handR = fk(elbowR, forearmLen, handRAngleDeg);

    // Solve 2-bone leg chains
    const kneeL = fk(hipL, thighLen, hpL);
    const footL = fk(kneeL, calfLen, hpL + knL);

    const kneeR = fk(hipR, thighLen, hpR);
    const footR = fk(kneeR, calfLen, hpR + knR);

    return {
        pelvis,
        torsoAngleDeg: torsoLean,
        neck,
        headAngleDeg: torsoLean * 0.6 + headTilt,
        shoulderL,
        elbowL,
        handL,
        handLAngleDeg,
        shoulderR,
        elbowR,
        handR,
        handRAngleDeg,
        hipL,
        kneeL,
        footL,
        hipR,
        kneeR,
        footR,
    };
}
