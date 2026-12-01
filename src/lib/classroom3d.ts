export interface Vec3 {
    x: number;
    y: number;
    z: number;
}

export interface ProjectedPoint {
    x: number;
    y: number;
    depth: number;
    scale: number;
    visible: boolean;
}

export interface Camera3D {
    pos: Vec3;
    target: Vec3;
    fov: number; // focal length in SVG px
}

export type CameraPresetId =
    | "auto"
    | "wide"
    | "teacher-ots"
    | "window-side"
    | "student-close"
    | "top-down";

export interface CameraPreset {
    id: CameraPresetId;
    label: string;
    shortDesc: string;
}

export const CAMERA_PRESETS: CameraPreset[] = [
    { id: "auto", label: "Auto Đạo diễn", shortDesc: "Tự động chuyển góc quay theo mạch phim" },
    { id: "wide", label: "Toàn cảnh lớp", shortDesc: "Góc rộng bao quát cả 10 học sinh & bảng" },
    { id: "teacher-ots", label: "Theo chân Thầy", shortDesc: "Góc quay bám sát thầy giáo đi phát đề" },
    { id: "window-side", label: "Góc cửa sổ", shortDesc: "Nhìn từ phía cây hoa ngoài cửa sổ vào" },
    { id: "student-close", label: "Cận cảnh bàn học", shortDesc: "Góc thấp nhìn mặt học sinh từ phía bảng" },
    { id: "top-down", label: "Góc trên cao", shortDesc: "Toàn cảnh 3D từ trần lớp nhìn xuống" },
];

export const FILM_DURATION = 24; // seconds per full cinematic loop

const VIEW_CX = 480;
const VIEW_CY = 270;
const NEAR_PLANE = 0.25;

function sub3(a: Vec3, b: Vec3): Vec3 {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross3(a: Vec3, b: Vec3): Vec3 {
    return {
        x: a.y * b.z - a.z * b.y,
        y: a.z * b.x - a.x * b.z,
        z: a.x * b.y - a.y * b.x,
    };
}

function dot3(a: Vec3, b: Vec3): number {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

function norm3(v: Vec3): Vec3 {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

export function smoothstep(t: number): number {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
}

interface CamBasis {
    right: Vec3;
    up: Vec3;
    forward: Vec3;
}

function getCamBasis(cam: Camera3D): CamBasis {
    const forward = norm3(sub3(cam.target, cam.pos));
    const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
    let right = cross3(forward, worldUp);
    if (Math.hypot(right.x, right.y, right.z) < 0.001) {
        right = { x: 1, y: 0, z: 0 };
    } else {
        right = norm3(right);
    }
    const up = cross3(right, forward);
    return { right, up, forward };
}

function worldToCamSpace(p: Vec3, cam: Camera3D, basis: CamBasis): Vec3 {
    const rel = sub3(p, cam.pos);
    return {
        x: dot3(rel, basis.right),
        y: dot3(rel, basis.up),
        z: dot3(rel, basis.forward),
    };
}

/**
 * Projects a 3D world point (X right, Y up, Z towards back of classroom)
 * onto the 960x540 SVG cinema frame.
 */
export function project3D(p: Vec3, cam: Camera3D): ProjectedPoint {
    const basis = getCamBasis(cam);
    const c = worldToCamSpace(p, cam, basis);

    if (c.z <= NEAR_PLANE) {
        return { x: VIEW_CX, y: VIEW_CY, depth: c.z, scale: 0, visible: false };
    }

    const scale = cam.fov / c.z;
    return {
        x: VIEW_CX + c.x * scale,
        y: VIEW_CY - c.y * scale,
        depth: c.z,
        scale,
        visible: true,
    };
}

/**
 * Sutherland-Hodgman near-plane clipper in camera space so large walls, floors,
 * and boards NEVER vanish or invert when orbiting 360° close to corners!
 */
export function projectQuad(pts: Vec3[], cam: Camera3D): {
    pointsStr: string;
    avgDepth: number;
    visible: boolean;
} {
    const basis = getCamBasis(cam);
    const camPts = pts.map((p) => worldToCamSpace(p, cam, basis));

    // Clip polygon against camZ >= NEAR_PLANE
    const clipped: Vec3[] = [];
    for (let i = 0; i < camPts.length; i++) {
        const curr = camPts[i];
        const prev = camPts[(i + camPts.length - 1) % camPts.length];
        const currIn = curr.z >= NEAR_PLANE;
        const prevIn = prev.z >= NEAR_PLANE;

        if (currIn !== prevIn) {
            const t = (NEAR_PLANE - prev.z) / (curr.z - prev.z);
            clipped.push({
                x: lerp(prev.x, curr.x, t),
                y: lerp(prev.y, curr.y, t),
                z: NEAR_PLANE,
            });
        }
        if (currIn) {
            clipped.push(curr);
        }
    }

    if (clipped.length < 3) {
        return { pointsStr: "", avgDepth: 0, visible: false };
    }

    const avgDepth =
        clipped.reduce((s, p) => s + p.z, 0) / clipped.length;
    const pointsStr = clipped
        .map((c) => {
            const sc = cam.fov / c.z;
            const sx = VIEW_CX + c.x * sc;
            const sy = VIEW_CY - c.y * sc;
            return `${sx.toFixed(1)},${sy.toFixed(1)}`;
        })
        .join(" ");

    return { pointsStr, avgDepth, visible: true };
}

/**
 * Computes an exact SVG 2D affine matrix `matrix(a, b, c, d, e, f)` that maps
 * a local 2D surface `[0..widthPx] x [0..heightPx]` directly onto a 3D plane
 * defined by its 3 world corners (topLeft, topRight, bottomLeft).
 * Keeps chalkboard text & diagrams glued flat to the 3D board at ANY camera angle!
 */
export function computePlaneAffineMatrix(
    topLeft: Vec3,
    topRight: Vec3,
    bottomLeft: Vec3,
    widthPx: number,
    heightPx: number,
    cam: Camera3D,
): string | null {
    const pTL = project3D(topLeft, cam);
    const pTR = project3D(topRight, cam);
    const pBL = project3D(bottomLeft, cam);
    if (!pTL.visible || !pTR.visible || !pBL.visible) return null;

    const a = (pTR.x - pTL.x) / widthPx;
    const b = (pTR.y - pTL.y) / widthPx;
    const c = (pBL.x - pTL.x) / heightPx;
    const d = (pBL.y - pTL.y) / heightPx;
    const e = pTL.x;
    const f = pTL.y;

    return `matrix(${a.toFixed(4)} ${b.toFixed(4)} ${c.toFixed(4)} ${d.toFixed(4)} ${e.toFixed(2)} ${f.toFixed(2)})`;
}

export type CharacterFacingView = "front" | "side" | "back";

/**
 * Determines whether the camera is viewing a character from the FRONT, SIDE, or BACK
 * based on their true 3D facing direction vector vs camera position.
 */
export function computeCharacterView(
    charPos: Vec3,
    facingDirXZ: { x: number; z: number },
    cam: Camera3D,
): {
    view: CharacterFacingView;
    frontDot: number; // +1 = looking at face, -1 = looking at back of head
    sideDot: number;  // >0 = camera is to character's right, <0 = to character's left
} {
    const toCamX = cam.pos.x - charPos.x;
    const toCamZ = cam.pos.z - charPos.z;
    const dist = Math.hypot(toCamX, toCamZ) || 1;
    const nx = toCamX / dist;
    const nz = toCamZ / dist;

    const fLen = Math.hypot(facingDirXZ.x, facingDirXZ.z) || 1;
    const fx = facingDirXZ.x / fLen;
    const fz = facingDirXZ.z / fLen;

    const frontDot = fx * nx + fz * nz;
    // 2D cross product (Y component) for left/right profile side
    const sideDot = fx * nz - fz * nx;

    let view: CharacterFacingView = "front";
    if (frontDot < -0.22) {
        view = "back";
    } else if (frontDot < 0.25) {
        view = "side";
    }

    return { view, frontDot, sideDot };
}

export interface StudentConfig {
    id: number;
    name: string;
    x: number;
    z: number;
    row: number;
    col: number;
    hair: "ponytail" | "bob" | "spiky" | "pigtails" | "tufts" | "curly";
    glasses: boolean;
    shirtColor: string;
    receiveTime: number;
    standWindow?: [number, number];
    reaction: string;
}

export const TEN_STUDENTS: StudentConfig[] = [
    // Row 1 (front, z = -1.6)
    { id: 0, name: "Minh", x: -2.1, z: -1.6, row: 0, col: 0, hair: "spiky", glasses: true, shirtColor: "#FCD22D", receiveTime: 3.2, standWindow: [2.7, 4.4], reaction: "Em cảm ơn thầy!" },
    { id: 1, name: "Lan", x: 2.1, z: -1.6, row: 0, col: 1, hair: "ponytail", glasses: false, shirtColor: "#F5A623", receiveTime: 4.1, reaction: "Đề hay quá!" },
    // Row 2 (z = -0.1)
    { id: 2, name: "Huy", x: -2.1, z: -0.1, row: 1, col: 0, hair: "tufts", glasses: false, shirtColor: "#88BDA4", receiveTime: 6.2, reaction: "Câu 1 dễ ợt!" },
    { id: 3, name: "My", x: 2.1, z: -0.1, row: 1, col: 1, hair: "pigtails", glasses: false, shirtColor: "#F7B7B7", receiveTime: 7.0, standWindow: [14.5, 17.5], reaction: "Thầy ơi câu 3..." },
    // Row 3 (z = 1.4)
    { id: 4, name: "Đức", x: -2.1, z: 1.4, row: 2, col: 0, hair: "curly", glasses: true, shirtColor: "#93C5FD", receiveTime: 9.2, reaction: "∑ = 10 điểm!" },
    { id: 5, name: "Anh", x: 2.1, z: 1.4, row: 2, col: 1, hair: "bob", glasses: false, shirtColor: "#FCD22D", receiveTime: 10.0, reaction: "Để em giải!" },
    // Row 4 (z = 2.9)
    { id: 6, name: "Khôi", x: -2.1, z: 2.9, row: 3, col: 0, hair: "spiky", glasses: false, shirtColor: "#F5A623", receiveTime: 12.2, standWindow: [11.7, 13.4], reaction: "Em nhận ạ!" },
    { id: 7, name: "Linh", x: 2.1, z: 2.9, row: 3, col: 1, hair: "ponytail", glasses: true, shirtColor: "#C4B5FD", receiveTime: 13.0, reaction: "Aha! Ra rồi ✨" },
    // Row 5 (back, z = 4.4)
    { id: 8, name: "Nam", x: -2.1, z: 4.4, row: 4, col: 0, hair: "tufts", glasses: false, shirtColor: "#88BDA4", receiveTime: 15.2, reaction: "Tập trung nào!" },
    { id: 9, name: "Thảo", x: 2.1, z: 4.4, row: 4, col: 1, hair: "pigtails", glasses: false, shirtColor: "#F7B7B7", receiveTime: 16.0, standWindow: [20.2, 22.6], reaction: "Em xong bài!" },
];

export interface TeacherState {
    pos: Vec3;
    facingVec: { x: number; z: number };
    isWalking: boolean;
    isHandingOut: boolean;
    handTargetStudentId: number | null;
    papersLeft: number;
}

interface Waypoint {
    t: number;
    x: number;
    z: number;
}

const TEACHER_PATH: Waypoint[] = [
    { t: 0.0, x: -2.4, z: -3.5 },
    { t: 1.6, x: -2.4, z: -3.5 },
    { t: 2.8, x: 0.0, z: -1.8 },
    { t: 4.4, x: 0.0, z: -1.8 },
    { t: 5.8, x: 0.0, z: -0.3 },
    { t: 7.4, x: 0.0, z: -0.3 },
    { t: 8.8, x: 0.0, z: 1.2 },
    { t: 10.4, x: 0.0, z: 1.2 },
    { t: 11.8, x: 0.0, z: 2.7 },
    { t: 13.4, x: 0.0, z: 2.7 },
    { t: 14.8, x: 0.0, z: 4.2 },
    { t: 16.5, x: 0.0, z: 4.2 },
    { t: 18.6, x: 3.4, z: 4.8 },
    { t: 20.6, x: 3.4, z: -1.6 },
    { t: 22.4, x: 0.6, z: -3.5 },
    { t: 24.0, x: -2.4, z: -3.5 },
];

export function solveTeacherAtTime(tRaw: number): TeacherState {
    const t = ((tRaw % FILM_DURATION) + FILM_DURATION) % FILM_DURATION;

    let i = 0;
    while (i < TEACHER_PATH.length - 2 && TEACHER_PATH[i + 1].t < t) {
        i++;
    }
    const a = TEACHER_PATH[i];
    const b = TEACHER_PATH[i + 1];
    const span = Math.max(0.001, b.t - a.t);
    const u = smoothstep((t - a.t) / span);

    const x = lerp(a.x, b.x, u);
    const z = lerp(a.z, b.z, u);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const speed = Math.hypot(dx, dz) / span;
    const isWalking = speed > 0.15;

    let handTargetStudentId: number | null = null;
    for (const st of TEN_STUDENTS) {
        if (t >= st.receiveTime - 0.55 && t <= st.receiveTime + 0.15) {
            handTargetStudentId = st.id;
            break;
        }
    }

    const papersLeft = TEN_STUDENTS.filter((s) => t < s.receiveTime).length;

    // True 3D facing vector on XZ plane
    let facingVec = { x: 0, z: 1 }; // default facing class (+Z)
    if (handTargetStudentId !== null) {
        const st = TEN_STUDENTS[handTargetStudentId];
        facingVec = { x: st.x - x, z: st.z - z };
    } else if (isWalking) {
        facingVec = { x: dx, z: dz };
    }

    return {
        pos: { x, y: 0, z },
        facingVec,
        isWalking,
        isHandingOut: handTargetStudentId !== null,
        handTargetStudentId,
        papersLeft,
    };
}

/**
 * Computes the active 3D camera with FULL 360° spherical orbit support.
 */
export function solveCamera3D(
    preset: CameraPresetId,
    tRaw: number,
    teacher: TeacherState,
    orbitYawDeg: number,
    orbitPitchDeg: number,
): { camera: Camera3D; activeShotLabel: string } {
    const t = ((tRaw % FILM_DURATION) + FILM_DURATION) % FILM_DURATION;

    let basePos: Vec3 = { x: 0.4, y: 3.1, z: 8.6 };
    let baseTarget: Vec3 = { x: 0, y: 1.1, z: 0.4 };
    let fov = 540;
    let activeShotLabel = "Toàn cảnh lớp học";

    if (preset === "wide") {
        basePos = { x: 0.6, y: 3.1, z: 8.5 };
        baseTarget = { x: 0, y: 1.15, z: 0.2 };
        fov = 520;
        activeShotLabel = "Cảnh toàn lớp (Wide Shot)";
    } else if (preset === "teacher-ots") {
        basePos = {
            x: teacher.pos.x + 1.6,
            y: 2.35,
            z: teacher.pos.z + 3.4,
        };
        baseTarget = {
            x: teacher.pos.x * 0.5,
            y: 1.1,
            z: teacher.pos.z - 1.2,
        };
        fov = 560;
        activeShotLabel = "Bám sát Thầy giáo (Tracking Shot)";
    } else if (preset === "window-side") {
        basePos = { x: 4.7, y: 2.2, z: 3.8 };
        baseTarget = { x: -2.2, y: 1.25, z: 0.2 };
        fov = 500;
        activeShotLabel = "Góc nhìn hướng ra cửa sổ cây hoa";
    } else if (preset === "student-close") {
        // Front-of-room low angle looking straight at students' faces!
        basePos = { x: 0.2, y: 1.6, z: -3.6 };
        baseTarget = { x: -0.2, y: 1.0, z: 1.8 };
        fov = 560;
        activeShotLabel = "Từ bảng nhìn xuống mặt học sinh (Reverse Shot)";
    } else if (preset === "top-down") {
        basePos = { x: 0.2, y: 9.2, z: 6.2 };
        baseTarget = { x: 0, y: 0.4, z: 0.6 };
        fov = 520;
        activeShotLabel = "Góc quay từ trên cao (Bird's-Eye)";
    } else {
        // AUTO DIRECTOR: 5-shot short film including reverse front-face shot!
        if (t < 4.8) {
            const u = smoothstep(t / 4.8);
            basePos = {
                x: lerp(1.6, 0.2, u),
                y: lerp(3.4, 2.7, u),
                z: lerp(9.0, 7.6, u),
            };
            baseTarget = { x: -0.4, y: 1.15, z: -0.8 };
            fov = 530;
            activeShotLabel = "Cảnh 1/5 · Toàn cảnh vào tiết kiểm tra";
        } else if (t < 10.6) {
            const u = smoothstep((t - 4.8) / 5.8);
            basePos = {
                x: lerp(4.6, 4.3, u),
                y: lerp(2.1, 2.4, u),
                z: lerp(2.4, 4.6, u),
            };
            baseTarget = {
                x: -1.8,
                y: 1.1,
                z: lerp(-0.6, 1.4, u),
            };
            fov = 510;
            activeShotLabel = "Cảnh 2/5 · Góc cửa sổ nắng & cây hoa";
        } else if (t < 16.5) {
            // Reverse front-facing shot so we see the students' smiling faces!
            const u = smoothstep((t - 10.6) / 5.9);
            basePos = {
                x: lerp(-1.0, 1.0, u),
                y: 1.85,
                z: -3.4,
            };
            baseTarget = { x: 0, y: 1.0, z: 2.0 };
            fov = 540;
            activeShotLabel = "Cảnh 3/5 · Góc từ bảng nhìn xuống gương mặt cả lớp";
        } else if (t < 20.5) {
            const u = smoothstep((t - 16.5) / 4.0);
            basePos = {
                x: lerp(-1.2, 1.4, u),
                y: 8.6,
                z: lerp(6.4, 5.6, u),
            };
            baseTarget = { x: 0.2, y: 0.5, z: 0.8 };
            fov = 520;
            activeShotLabel = "Cảnh 4/5 · Góc cao thầy đi kiểm tra quanh lớp";
        } else {
            const u = smoothstep((t - 20.5) / 3.5);
            basePos = {
                x: lerp(-1.2, 0.5, u),
                y: lerp(1.7, 2.8, u),
                z: lerp(6.8, 8.6, u),
            };
            baseTarget = { x: 0.2, y: 1.15, z: -0.4 };
            fov = 540;
            activeShotLabel = "Cảnh 5/5 · Cả lớp chăm chú làm bài";
        }
    }

    // Apply UNCLAMPED 360° user spherical orbit around baseTarget!
    if (Math.abs(orbitYawDeg) > 0.01 || Math.abs(orbitPitchDeg) > 0.01) {
        const offset = sub3(basePos, baseTarget);
        const radius = Math.hypot(offset.x, offset.y, offset.z);
        const curYaw = Math.atan2(offset.x, offset.z);
        const curPitch = Math.asin(
            Math.max(-0.95, Math.min(0.95, offset.y / (radius || 1))),
        );

        const nextYaw = curYaw + (orbitYawDeg * Math.PI) / 180;
        const nextPitch = Math.max(
            0.08,
            Math.min(1.38, curPitch + (orbitPitchDeg * Math.PI) / 180),
        );

        basePos = {
            x: baseTarget.x + radius * Math.cos(nextPitch) * Math.sin(nextYaw),
            y: baseTarget.y + radius * Math.sin(nextPitch),
            z: baseTarget.z + radius * Math.cos(nextPitch) * Math.cos(nextYaw),
        };
    }

    return {
        camera: { pos: basePos, target: baseTarget, fov },
        activeShotLabel,
    };
}
