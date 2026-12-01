import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    Play,
    Pause,
    Camera,
    RotateCcw,
    BookOpen,
    ChevronDown,
    ChevronUp,
    Move3d,
    Film,
} from "lucide-react";
import {
    Vec3,
    Camera3D,
    CameraPresetId,
    CAMERA_PRESETS,
    FILM_DURATION,
    TEN_STUDENTS,
    StudentConfig,
    project3D,
    projectQuad,
    computePlaneAffineMatrix,
    computeCharacterView,
    solveTeacherAtTime,
    solveCamera3D,
    lerp,
    smoothstep,
} from "../lib/classroom3d";

const INK = "var(--text-primary)";
const PAPER = "var(--bg-card)";
const HAIR_BACK = "#3A332E";

interface RenderItem {
    key: string;
    depth: number;
    node: React.ReactNode;
}

/**
 * Draws a 3D projected wooden desk (top, subtle rim apron, 4 legs) + optional landed exam paper.
 */
function renderDesk3D(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    cam: Camera3D,
    hasPaper: boolean,
    isTeacherDesk = false,
    papersStackCount = 0,
): React.ReactNode {
    const hw = w / 2;
    const hd = d / 2;
    const topPts: Vec3[] = [
        { x: cx - hw, y: h, z: cz - hd },
        { x: cx + hw, y: h, z: cz - hd },
        { x: cx + hw, y: h, z: cz + hd },
        { x: cx - hw, y: h, z: cz + hd },
    ];
    // Slim under-desk rail (leaves student legs/torso cleanly visible from front & back!)
    const railH = isTeacherDesk ? h * 0.42 : h * 0.72;
    const frontPts: Vec3[] = [
        { x: cx - hw, y: h, z: cz + hd },
        { x: cx + hw, y: h, z: cz + hd },
        { x: cx + hw, y: railH, z: cz + hd },
        { x: cx - hw, y: railH, z: cz + hd },
    ];
    const backPts: Vec3[] = [
        { x: cx - hw, y: h, z: cz - hd },
        { x: cx + hw, y: h, z: cz - hd },
        { x: cx + hw, y: railH, z: cz - hd },
        { x: cx - hw, y: railH, z: cz - hd },
    ];

    const topQ = projectQuad(topPts, cam);
    if (!topQ.visible) return null;
    const frontQ = projectQuad(frontPts, cam);
    const backQ = projectQuad(backPts, cam);

    const legs: [Vec3, Vec3][] = [
        [
            { x: cx - hw + 0.06, y: h, z: cz - hd + 0.05 },
            { x: cx - hw + 0.06, y: 0, z: cz - hd + 0.05 },
        ],
        [
            { x: cx + hw - 0.06, y: h, z: cz - hd + 0.05 },
            { x: cx + hw - 0.06, y: 0, z: cz - hd + 0.05 },
        ],
        [
            { x: cx - hw + 0.06, y: h, z: cz + hd - 0.05 },
            { x: cx - hw + 0.06, y: 0, z: cz + hd - 0.05 },
        ],
        [
            { x: cx + hw - 0.06, y: h, z: cz + hd - 0.05 },
            { x: cx + hw - 0.06, y: 0, z: cz + hd - 0.05 },
        ],
    ];

    const paperQ = hasPaper
        ? projectQuad(
              [
                  { x: cx - 0.22, y: h + 0.015, z: cz - 0.14 },
                  { x: cx + 0.22, y: h + 0.015, z: cz - 0.12 },
                  { x: cx + 0.2, y: h + 0.015, z: cz + 0.16 },
                  { x: cx - 0.24, y: h + 0.015, z: cz + 0.14 },
              ],
              cam,
          )
        : null;

    const vaseBase = isTeacherDesk
        ? project3D({ x: cx + hw * 0.55, y: h, z: cz - 0.06 }, cam)
        : null;

    return (
        <g>
            {legs.map(([a, b], idx) => {
                const pa = project3D(a, cam);
                const pb = project3D(b, cam);
                if (!pa.visible || !pb.visible) return null;
                return (
                    <line
                        key={idx}
                        x1={pa.x}
                        y1={pa.y}
                        x2={pb.x}
                        y2={pb.y}
                        stroke={INK}
                        strokeWidth={Math.max(1.2, Math.min(2.6, pa.scale * 0.025))}
                        strokeLinecap="round"
                    />
                );
            })}

            {backQ.visible && backQ.avgDepth > frontQ.avgDepth && (
                <polygon
                    points={backQ.pointsStr}
                    fill={isTeacherDesk ? "#C49A76" : "#DFC3A5"}
                    stroke={INK}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                />
            )}
            {frontQ.visible && (
                <polygon
                    points={frontQ.pointsStr}
                    fill={isTeacherDesk ? "#B78C67" : "#D4B391"}
                    stroke={INK}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                />
            )}

            <polygon
                points={topQ.pointsStr}
                fill={isTeacherDesk ? "#D9B48F" : "#EDD7BD"}
                stroke={INK}
                strokeWidth="1.6"
                strokeLinejoin="round"
            />

            {paperQ && paperQ.visible && (
                <polygon
                    points={paperQ.pointsStr}
                    fill="#FFFFFF"
                    stroke={INK}
                    strokeWidth="1.1"
                />
            )}

            {isTeacherDesk && papersStackCount > 0 && (
                (() => {
                    const stQ = projectQuad(
                        [
                            { x: cx - 0.45, y: h + 0.05, z: cz - 0.16 },
                            { x: cx - 0.05, y: h + 0.05, z: cz - 0.14 },
                            { x: cx - 0.08, y: h + 0.05, z: cz + 0.18 },
                            { x: cx - 0.48, y: h + 0.05, z: cz + 0.16 },
                        ],
                        cam,
                    );
                    return stQ.visible ? (
                        <polygon
                            points={stQ.pointsStr}
                            fill="#FFFFFF"
                            stroke={INK}
                            strokeWidth="1.3"
                        />
                    ) : null;
                })()
            )}
            {isTeacherDesk && vaseBase && vaseBase.visible && (
                <g
                    transform={`translate(${vaseBase.x.toFixed(1)}, ${vaseBase.y.toFixed(1)}) scale(${(vaseBase.scale / 85).toFixed(3)})`}
                >
                    <path
                        d="M -6 0 L -4 -14 L 4 -14 L 6 0 Z"
                        fill="#88BDA4"
                        stroke={INK}
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                    <line x1="-2" y1="-14" x2="-5" y2="-24" stroke="#395953" strokeWidth="1.5" />
                    <line x1="2" y1="-14" x2="5" y2="-23" stroke="#395953" strokeWidth="1.5" />
                    <circle cx="-5" cy="-25" r="3.5" fill="#F28B82" stroke={INK} strokeWidth="1.1" />
                    <circle cx="5" cy="-24" r="3.5" fill="#FCD22D" stroke={INK} strokeWidth="1.1" />
                </g>
            )}
        </g>
    );
}

/**
 * Draws an organic Bezier-headed FK student with TRUE 3D Front / Side / Back head views!
 * Never shows a face when viewed from behind the head.
 */
function renderStudent3D(
    st: StudentConfig,
    cam: Camera3D,
    t: number,
): RenderItem | null {
    let stand = 0;
    if (st.standWindow) {
        const [s0, s1] = st.standWindow;
        if (t >= s0 && t <= s1) {
            const rampIn = smoothstep((t - s0) / 0.45);
            const rampOut = smoothstep((s1 - t) / 0.45);
            stand = Math.min(rampIn, rampOut);
        }
    }

    const hasExam = t >= st.receiveTime;
    const justReceived = t >= st.receiveTime && t <= st.receiveTime + 2.0;
    const isAsking = stand > 0.5 && st.id === 3;
    const isWriting = hasExam && stand < 0.25;

    // Anchor at seat floor, but compute depth & visibility from torso center so student NEVER vanishes behind desk!
    const seatFloor: Vec3 = { x: st.x, y: 0, z: st.z + 0.44 };
    const torsoWorld: Vec3 = { x: st.x, y: 0.72 + stand * 0.24, z: st.z + 0.44 };
    const pFloor = project3D(seatFloor, cam);
    const pTorso = project3D(torsoWorld, cam);
    if (!pTorso.visible) return null;

    // Fallback screen anchor if floor foot is clipped while torso is visible
    const anchorX = pFloor.visible ? pFloor.x : pTorso.x;
    const anchorY = pFloor.visible ? pFloor.y : pTorso.y + (pTorso.scale / 82) * 52;
    const s = pTorso.scale / 82;

    // Compute true 3D view angle: students face the chalkboard (0, -1)
    const { view, sideDot } = computeCharacterView(
        torsoWorld,
        { x: 0, z: -1 },
        cam,
    );

    const yLift = stand * 20;
    const writeBob = isWriting ? Math.sin(t * 7 + st.id) * 1.4 : 0;
    const headTilt = isWriting
        ? 8 + Math.sin(t * 2.5 + st.id) * 3
        : Math.sin(t * 1.8 + st.id * 1.3) * 4;
    const handRaiseY = isAsking ? -26 + Math.sin(t * 6) * 3 : stand > 0.4 ? -12 : 4;

    const blinkCycle = (t + st.id * 1.17) % 4.3;
    const isBlinking = blinkCycle > 4.14;

    // Horizontal face shift in front/side views for 3D head turn illusion
    const faceShiftX =
        view === "side" ? (sideDot > 0 ? 7 : -7) : -sideDot * 4.5;

    const node = (
        <g
            transform={`translate(${anchorX.toFixed(1)}, ${anchorY.toFixed(1)}) scale(${s.toFixed(3)})`}
        >
            {/* Chair (behind when front-view, in front of legs when back-view) */}
            {view !== "back" && (
                <path
                    d="M -14 -24 L 14 -24 L 14 0 M -14 -24 L -14 0 M -14 -44 L -14 -24 M 14 -44 L 14 -24 M -14 -44 L 14 -44"
                    fill="none"
                    stroke={INK}
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.7"
                />
            )}

            <g transform={`translate(0, ${(-yLift).toFixed(1)})`}>
                {/* Legs */}
                <path
                    d={
                        stand > 0.4
                            ? "M -6 -28 L -7 20 M 6 -28 L 7 20"
                            : "M -6 -26 Q -10 -12 -8 0 M 6 -26 Q 10 -12 8 0"
                    }
                    fill="none"
                    stroke={INK}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />

                {/* Torso Shirt */}
                <path
                    d="M -11 -52 L 11 -52 L 14 -24 C 4 -22, -4 -22, -14 -24 Z"
                    fill={st.shirtColor}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />

                {/* Arms locked at shoulders */}
                <path
                    d={`M -10 -49 Q -18 ${(-38 + writeBob).toFixed(1)} -12 ${(-30 + writeBob).toFixed(1)}`}
                    fill="none"
                    stroke={INK}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                />
                <path
                    d={`M 10 -49 Q 20 ${(-44 + handRaiseY * 0.5).toFixed(1)} ${isAsking ? 18 : 13} ${(-36 + handRaiseY).toFixed(1)}`}
                    fill="none"
                    stroke={INK}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                />

                {/* TRUE 3D VIEW-AWARE ORGANIC BEZIER HEAD */}
                <g
                    transform={`translate(0, -52) rotate(${headTilt.toFixed(1)})`}
                >
                    {view === "back" ? (
                        /* ── BACK OF HEAD: Covered in hair, NO face! ── */
                        <g>
                            {/* Base Back-of-Head Silhouette filled with hair */}
                            <path
                                d="M -1 0 C -11 0, -18 -7, -17 -16 C -16 -26, -9 -31, 0 -31 C 10 -31, 17 -25, 17 -15 C 17 -6, 10 0, -1 0 Z"
                                fill={HAIR_BACK}
                                stroke={INK}
                                strokeWidth="2.1"
                            />
                            {/* Little ear tips peeking at sides */}
                            <path d="M -17 -16 C -21 -17, -21 -12, -17 -12 M 17 -16 C 21 -17, 21 -12, 17 -12" fill={PAPER} stroke={INK} strokeWidth="1.6" />
                            {/* Hairstyle back silhouettes */}
                            {st.hair === "ponytail" && (
                                <g>
                                    <path
                                        d="M 0 -18 C 6 -16, 12 -4, 6 8 C 0 10, -6 6, -4 -4 C -3 -10, -2 -15, 0 -18 Z"
                                        fill={HAIR_BACK}
                                        stroke={INK}
                                        strokeWidth="1.9"
                                    />
                                    <circle cx="0" cy="-16" r="3" fill="var(--note-coral)" stroke={INK} strokeWidth="1.2" />
                                </g>
                            )}
                            {st.hair === "pigtails" && (
                                <g>
                                    <path d="M -15 -14 C -25 -12, -28 0, -19 4 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" />
                                    <path d="M 15 -14 C 25 -12, 28 0, 19 4 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" />
                                </g>
                            )}
                            {st.hair === "bob" && (
                                <path d="M -17 -14 L -20 1 C -10 4, 10 4, 20 1 L 17 -14 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.9" />
                            )}
                            {st.hair === "curly" && (
                                <path d="M -14 -24 C -24 -24, -26 -8, -16 -2 L 16 -2 C 26 -8, 24 -24, 14 -24 C 8 -34, -8 -34, -14 -24 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.9" />
                            )}
                            {st.hair === "spiky" && (
                                <path d="M -14 -23 L -17 -31 L -8 -28 L -2 -36 L 5 -29 L 13 -33 L 15 -23 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                            )}
                            {st.hair === "tufts" && (
                                <path d="M -2 -31 C -2 -36, 1 -39, 4 -39 M 2 -31 C 5 -35, 9 -36, 12 -34" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                            )}
                            {/* Subtle hair sheen lines on back of head */}
                            <path d="M -8 -22 Q 0 -26 8 -22" fill="none" stroke="#FFFFFF" strokeWidth="1.3" strokeOpacity="0.28" strokeLinecap="round" />
                        </g>
                    ) : (
                        /* ── FRONT OR 3/4 SIDE PROFILE VIEW ── */
                        <g>
                            {st.hair === "ponytail" && (
                                <path
                                    d={
                                        sideDot > 0
                                            ? "M -14 -22 C -26 -24, -30 -8, -22 2 C -18 2, -16 -8, -14 -16 Z"
                                            : "M 14 -22 C 26 -24, 30 -8, 22 2 C 18 2, 16 -8, 14 -16 Z"
                                    }
                                    fill={HAIR_BACK}
                                    stroke={INK}
                                    strokeWidth="1.9"
                                />
                            )}
                            {st.hair === "pigtails" && (
                                <g>
                                    <path d="M -15 -16 C -25 -14, -27 -2, -19 2 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" />
                                    <path d="M 15 -16 C 25 -14, 27 -2, 19 2 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" />
                                </g>
                            )}
                            {st.hair === "bob" && (
                                <path d="M -16 -16 L -20 -1 C -10 2, 10 2, 20 -1 L 16 -16 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" />
                            )}
                            {st.hair === "curly" && (
                                <path d="M -14 -24 C -24 -24, -26 -8, -16 -3 L 16 -3 C 26 -8, 24 -24, 14 -24 C 8 -34, -8 -34, -14 -24 Z" fill={HAIR_BACK} stroke={INK} strokeWidth="1.8" />
                            )}

                            {/* Organic Bezier Head */}
                            <path
                                d="M -1 0 C -11 0, -18 -7, -17 -16 C -16 -26, -9 -31, 0 -31 C 10 -31, 17 -25, 17 -15 C 17 -6, 10 0, -1 0 Z"
                                fill={PAPER}
                                stroke={INK}
                                strokeWidth="2.1"
                            />

                            {/* Front Hair Crown */}
                            {st.hair === "spiky" && (
                                <path
                                    d="M -15 -22 L -18 -30 L -9 -27 L -3 -35 L 4 -28 L 13 -32 L 15 -22 Z"
                                    fill={HAIR_BACK}
                                    stroke={INK}
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                            )}
                            {st.hair === "tufts" && (
                                <path
                                    d="M -2 -31 C -2 -36, 1 -39, 4 -39 M 2 -31 C 5 -35, 9 -36, 12 -34"
                                    fill="none"
                                    stroke={INK}
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                />
                            )}
                            {(st.hair === "ponytail" || st.hair === "pigtails" || st.hair === "bob") && (
                                <path
                                    d="M -16 -20 C -8 -25, -2 -29, 0 -31 C 4 -28, 10 -24, 16 -20 C 14 -29, 6 -32, 0 -32 C -7 -32, -15 -28, -16 -20 Z"
                                    fill={HAIR_BACK}
                                    stroke={INK}
                                    strokeWidth="1.5"
                                />
                            )}

                            {/* Shifted Face Group (Front vs 3/4 Side Profile) */}
                            <g transform={`translate(${faceShiftX.toFixed(1)}, 0)`}>
                                {st.glasses && (
                                    <g>
                                        {view === "front" ? (
                                            <>
                                                <circle cx="-6" cy="-16" r="5" fill="none" stroke={INK} strokeWidth="1.5" />
                                                <circle cx="6" cy="-16" r="5" fill="none" stroke={INK} strokeWidth="1.5" />
                                                <line x1="-1" y1="-16" x2="1" y2="-16" stroke={INK} strokeWidth="1.5" />
                                            </>
                                        ) : (
                                            <circle cx="0" cy="-16" r="5" fill="none" stroke={INK} strokeWidth="1.5" />
                                        )}
                                    </g>
                                )}

                                {view === "side" ? (
                                    /* Single profile eye + side smile */
                                    <>
                                        {isBlinking ? (
                                            <line x1="-2" y1="-16" x2="2" y2="-16" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                                        ) : (
                                            <line x1="0" y1="-18" x2="0" y2="-14" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
                                        )}
                                        <path d="M -3 -9 Q 1 -6 5 -9" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                                    </>
                                ) : (
                                    /* Full Front Face */
                                    <>
                                        {isBlinking ? (
                                            <>
                                                <line x1="-8" y1="-16" x2="-4" y2="-16" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                                                <line x1="4" y1="-16" x2="8" y2="-16" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                                            </>
                                        ) : (
                                            <>
                                                <line x1="-6" y1="-18" x2="-6" y2="-14" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
                                                <line x1="6" y1="-18" x2="6" y2="-14" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
                                            </>
                                        )}
                                        <path d="M -6 -9 Q 0 -4 6 -9" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                                    </>
                                )}
                            </g>
                        </g>
                    )}
                </g>

                {/* Reaction Speech Bubble */}
                {(justReceived || isAsking) && (
                    <g transform="translate(0, -96)">
                        <rect
                            x="-42"
                            y="-16"
                            width="84"
                            height="20"
                            rx="10"
                            fill="#FFFFFF"
                            stroke="var(--note-coral)"
                            strokeWidth="1.5"
                        />
                        <text
                            x="0"
                            y="-3"
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="700"
                            fill="#1A2824"
                        >
                            {st.reaction}
                        </text>
                    </g>
                )}
            </g>

            {/* Chair backrest in front when viewing from behind the student! */}
            {view === "back" && (
                <path
                    d="M -14 -24 L 14 -24 L 14 0 M -14 -24 L -14 0 M -14 -44 L -14 -24 M 14 -44 L 14 -24 M -14 -44 L 14 -44"
                    fill="none"
                    stroke={INK}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.85"
                />
            )}
        </g>
    );

    return { key: `student-${st.id}`, depth: pTorso.depth, node };
}

/**
 * Draws the walking FK Teacher with TRUE 3D Front / Side / Back head views!
 */
function renderTeacher3D(cam: Camera3D, t: number): RenderItem | null {
    const teacher = solveTeacherAtTime(t);
    const torsoWorld: Vec3 = { x: teacher.pos.x, y: 0.9, z: teacher.pos.z };
    const pFloor = project3D(teacher.pos, cam);
    const pTorso = project3D(torsoWorld, cam);
    if (!pTorso.visible) return null;

    const anchorX = pFloor.visible ? pFloor.x : pTorso.x;
    const anchorY = pFloor.visible ? pFloor.y : pTorso.y + (pTorso.scale / 76) * 68;
    const s = pTorso.scale / 76;

    const { view, sideDot } = computeCharacterView(
        torsoWorld,
        teacher.facingVec,
        cam,
    );

    const walkPhase = teacher.isWalking ? t * 7.2 : t * 2.2;
    const legSwing = teacher.isWalking ? Math.sin(walkPhase) * 14 : 0;
    const bounce = teacher.isWalking
        ? Math.abs(Math.cos(walkPhase)) * 4
        : Math.sin(walkPhase) * 1.2;
    const armReach = teacher.isHandingOut ? 22 : 12;
    const screenDir = sideDot >= 0 ? 1 : -1;

    const node = (
        <g
            transform={`translate(${anchorX.toFixed(1)}, ${anchorY.toFixed(1)}) scale(${(s * screenDir).toFixed(3)}, ${s.toFixed(3)})`}
        >
            <ellipse cx="0" cy="1" rx="18" ry="4.5" fill={INK} opacity="0.14" />

            <g transform={`translate(0, ${(-bounce).toFixed(1)})`}>
                {/* FK Walking Legs */}
                <path
                    d={`M -5 -38 Q ${(-6 + legSwing * 0.6).toFixed(1)} -18 ${(-5 + legSwing).toFixed(1)} 0`}
                    fill="none"
                    stroke={INK}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                />
                <path
                    d={`M 5 -38 Q ${(6 - legSwing * 0.6).toFixed(1)} -18 ${(5 - legSwing).toFixed(1)} 0`}
                    fill="none"
                    stroke={INK}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                />

                {/* Blazer */}
                <path
                    d="M -13 -76 L 13 -76 L 16 -36 C 5 -34, -5 -34, -16 -36 Z"
                    fill="#4B726B"
                    stroke={INK}
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                />
                {/* Show collar/tie only when not viewed from behind */}
                {view !== "back" && (
                    <path
                        d="M -6 -76 L 0 -66 L 6 -76 M 0 -66 L 0 -52"
                        fill="none"
                        stroke="#FCD22D"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                )}

                {/* Back Arm */}
                <path
                    d={`M -12 -72 Q ${(-20 - legSwing * 0.5).toFixed(1)} -56 ${(-16 - legSwing * 0.7).toFixed(1)} -44`}
                    fill="none"
                    stroke={INK}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />

                {/* Front Arm Holding Exam Stack */}
                <path
                    d={`M 12 -72 Q ${(18 + armReach * 0.4).toFixed(1)} -62 ${(16 + armReach).toFixed(1)} -58`}
                    fill="none"
                    stroke={INK}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />

                {teacher.papersLeft > 0 && (
                    <g transform={`translate(${(18 + armReach).toFixed(1)}, -60)`}>
                        <polygon points="-8,4 10,-2 18,4 0,10" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
                        {teacher.papersLeft > 3 && (
                            <polygon points="-8,0 10,-6 18,0 0,6" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
                        )}
                        {teacher.papersLeft > 6 && (
                            <polygon points="-8,-4 10,-10 18,-4 0,2" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
                        )}
                    </g>
                )}

                {/* TRUE 3D VIEW-AWARE TEACHER HEAD */}
                <g transform="translate(0, -76)">
                    {view === "back" ? (
                        /* Back of Teacher's Head (Full Hair, NO Face!) */
                        <g>
                            <path
                                d="M -1 0 C -13 0, -21 -8, -20 -19 C -19 -30, -10 -37, 0 -37 C 11 -37, 20 -29, 20 -18 C 20 -7, 12 0, -1 0 Z"
                                fill={HAIR_BACK}
                                stroke={INK}
                                strokeWidth="2.3"
                            />
                            <path d="M -20 -19 C -24 -20, -24 -14, -20 -14 M 20 -19 C 24 -20, 24 -14, 20 -14" fill={PAPER} stroke={INK} strokeWidth="1.7" />
                            <path d="M -10 -26 Q 0 -31 10 -26" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.28" strokeLinecap="round" />
                        </g>
                    ) : (
                        /* Front or Side Profile Teacher Head */
                        <g>
                            <path
                                d="M -1 0 C -13 0, -21 -8, -20 -19 C -19 -30, -10 -37, 0 -37 C 11 -37, 20 -29, 20 -18 C 20 -7, 12 0, -1 0 Z"
                                fill={PAPER}
                                stroke={INK}
                                strokeWidth="2.3"
                            />
                            <path
                                d="M -19 -23 C -14 -39, 12 -40, 19 -24 C 10 -30, -8 -30, -19 -23 Z"
                                fill={HAIR_BACK}
                                stroke={INK}
                                strokeWidth="1.8"
                            />
                            {view === "side" ? (
                                <g transform="translate(7, 0)">
                                    <circle cx="0" cy="-19" r="5.5" fill="none" stroke={INK} strokeWidth="1.7" />
                                    <line x1="1" y1="-21" x2="1" y2="-17" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
                                    <path d="M -3 -10 Q 2 -6 7 -10" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                                </g>
                            ) : (
                                <g>
                                    <circle cx="-6" cy="-19" r="6" fill="none" stroke={INK} strokeWidth="1.7" />
                                    <circle cx="8" cy="-19" r="6" fill="none" stroke={INK} strokeWidth="1.7" />
                                    <line x1="0" y1="-19" x2="2" y2="-19" stroke={INK} strokeWidth="1.7" />
                                    <line x1="-5" y1="-21" x2="-5" y2="-17" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
                                    <line x1="9" y1="-21" x2="9" y2="-17" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
                                    <path d="M -5 -10 Q 2 -4 10 -10" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                                </g>
                            )}
                        </g>
                    )}
                </g>
            </g>
        </g>
    );

    return { key: "teacher-main", depth: pTorso.depth - 0.05, node };
}

export default function ClassroomFilmStage() {
    const [playing, setPlaying] = useState(true);
    const [time, setTime] = useState(0);
    const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
    const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("auto");

    // FULL 360° Free Orbit drag offsets (UNCLAMPED yaw!)
    const [orbitYaw, setOrbitYaw] = useState(0);
    const [orbitPitch, setOrbitPitch] = useState(0);
    const dragRef = useRef<{ active: boolean; x: number; y: number }>({
        active: false,
        x: 0,
        y: 0,
    });

    const [showSkillDoc, setShowSkillDoc] = useState(false);

    useEffect(() => {
        if (!playing) return;
        let rafId = 0;
        let last = performance.now();
        const step = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            setTime((prev) => (prev + dt * speed) % FILM_DURATION);
            rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [playing, speed]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current.x = e.clientX;
        dragRef.current.y = e.clientY;
        // UNCLAMPED 360° horizontal orbit!
        setOrbitYaw((y) => y - dx * 0.35);
        setOrbitPitch((p) => Math.max(-40, Math.min(55, p + dy * 0.22)));
    };

    const handlePointerUp = () => {
        dragRef.current.active = false;
    };

    const teacher = solveTeacherAtTime(time);
    const { camera, activeShotLabel } = solveCamera3D(
        cameraPreset,
        time,
        teacher,
        orbitYaw,
        orbitPitch,
    );

    // ─── 1. 3D ROOM SHELL (Near-plane clipped + True 4-Wall Backface Culling for 360° Orbit!) ───
    const floorQuad = projectQuad(
        [
            { x: -5.2, y: 0, z: -4.8 },
            { x: 5.2, y: 0, z: -4.8 },
            { x: 5.2, y: 0, z: 6.2 },
            { x: -5.2, y: 0, z: 6.2 },
        ],
        camera,
    );

    const showFrontWall = camera.pos.z > -4.6;
    const showBackWall = camera.pos.z < 6.0;
    const showLeftWall = camera.pos.x > -5.0;
    const showRightWall = camera.pos.x < 5.0;

    const frontWallQuad = showFrontWall
        ? projectQuad(
              [
                  { x: -5.2, y: 3.8, z: -4.8 },
                  { x: 5.2, y: 3.8, z: -4.8 },
                  { x: 5.2, y: 0, z: -4.8 },
                  { x: -5.2, y: 0, z: -4.8 },
              ],
              camera,
          )
        : null;

    const backWallQuad = showBackWall
        ? projectQuad(
              [
                  { x: 5.2, y: 3.8, z: 6.2 },
                  { x: -5.2, y: 3.8, z: 6.2 },
                  { x: -5.2, y: 0, z: 6.2 },
                  { x: 5.2, y: 0, z: 6.2 },
              ],
              camera,
          )
        : null;

    const leftWallQuad = showLeftWall
        ? projectQuad(
              [
                  { x: -5.2, y: 3.8, z: 6.2 },
                  { x: -5.2, y: 3.8, z: -4.8 },
                  { x: -5.2, y: 0, z: -4.8 },
                  { x: -5.2, y: 0, z: 6.2 },
              ],
              camera,
          )
        : null;

    const rightWallQuad = showRightWall
        ? projectQuad(
              [
                  { x: 5.2, y: 3.8, z: -4.8 },
                  { x: 5.2, y: 3.8, z: 6.2 },
                  { x: 5.2, y: 0, z: 6.2 },
                  { x: 5.2, y: 0, z: -4.8 },
              ],
              camera,
          )
        : null;

    // Chalkboard on Front Wall (z = -4.76) + TRUE 3D AFFINE MATRIX FOR BOARD TEXT!
    const boardFrameQ = showFrontWall
        ? projectQuad(
              [
                  { x: -3.1, y: 2.85, z: -4.76 },
                  { x: 3.1, y: 2.85, z: -4.76 },
                  { x: 3.1, y: 1.05, z: -4.76 },
                  { x: -3.1, y: 1.05, z: -4.76 },
              ],
              camera,
          )
        : null;
    const boardSlateQ = showFrontWall
        ? projectQuad(
              [
                  { x: -2.95, y: 2.74, z: -4.75 },
                  { x: 2.95, y: 2.74, z: -4.75 },
                  { x: 2.95, y: 1.15, z: -4.75 },
                  { x: -2.95, y: 1.15, z: -4.75 },
              ],
              camera,
          )
        : null;

    // Exact 2D affine matrix gluing a 360x100 local chalk canvas onto the 3D chalkboard plane!
    const boardTextMatrix = showFrontWall
        ? computePlaneAffineMatrix(
              { x: -2.9, y: 2.7, z: -4.74 },
              { x: 2.9, y: 2.7, z: -4.74 },
              { x: -2.9, y: 1.18, z: -4.74 },
              360,
              100,
              camera,
          )
        : null;

    const clockPos = showFrontWall
        ? project3D({ x: 3.9, y: 2.75, z: -4.75 }, camera)
        : null;

    // Side Windows on Left Wall (x = -5.16)
    const win1Q = showLeftWall
        ? projectQuad(
              [
                  { x: -5.16, y: 2.9, z: -3.4 },
                  { x: -5.16, y: 2.9, z: 0.4 },
                  { x: -5.16, y: 1.0, z: 0.4 },
                  { x: -5.16, y: 1.0, z: -3.4 },
              ],
              camera,
          )
        : null;
    const win2Q = showLeftWall
        ? projectQuad(
              [
                  { x: -5.16, y: 2.9, z: 1.4 },
                  { x: -5.16, y: 2.9, z: 5.0 },
                  { x: -5.16, y: 1.0, z: 5.0 },
                  { x: -5.16, y: 1.0, z: 1.4 },
              ],
              camera,
          )
        : null;

    const breeze = Math.sin(time * 1.9) * 0.12;
    const outdoorTrees = [
        { x: -6.4, z: -2.2, h: 2.5, r: 0.85, color: "#7BB686" },
        { x: -6.8, z: -0.2, h: 2.9, r: 1.05, color: "#659E76" },
        { x: -6.3, z: 2.4, h: 2.6, r: 0.9, color: "#88BDA4" },
        { x: -6.9, z: 4.1, h: 2.8, r: 0.95, color: "#659E76" },
    ];
    const outdoorFlowers = [
        { x: -5.7, z: -2.6, color: "#F28B82" },
        { x: -5.8, z: -1.3, color: "#FCD22D" },
        { x: -5.7, z: 0.0, color: "#FF9AA2" },
        { x: -5.8, z: 2.0, color: "#FCD22D" },
        { x: -5.7, z: 3.3, color: "#F28B82" },
        { x: -5.8, z: 4.5, color: "#C4B5FD" },
    ];

    const sunPatch1 = projectQuad(
        [
            { x: -4.8, y: 0.01, z: -3.0 },
            { x: -0.4, y: 0.01, z: -2.6 },
            { x: -0.4, y: 0.01, z: 0.6 },
            { x: -4.8, y: 0.01, z: 0.2 },
        ],
        camera,
    );
    const sunPatch2 = projectQuad(
        [
            { x: -4.8, y: 0.01, z: 1.6 },
            { x: -0.4, y: 0.01, z: 2.0 },
            { x: -0.4, y: 0.01, z: 5.0 },
            { x: -4.8, y: 0.01, z: 4.6 },
        ],
        camera,
    );

    // ─── 2. BUILD DEPTH-SORTED 3D RENDERABLES (Painter's Algorithm!) ───
    const renderables: RenderItem[] = [];

    const tdCenter = project3D({ x: -2.5, y: 0.45, z: -3.5 }, camera);
    if (tdCenter.visible) {
        renderables.push({
            key: "teacher-desk",
            depth: tdCenter.depth,
            node: renderDesk3D(
                -2.5,
                -3.5,
                1.5,
                0.78,
                0.78,
                camera,
                false,
                true,
                teacher.papersLeft,
            ),
        });
    }

    for (const st of TEN_STUDENTS) {
        const deskDepthPt = project3D({ x: st.x, y: 0.42, z: st.z }, camera);
        if (deskDepthPt.visible) {
            renderables.push({
                key: `desk-${st.id}`,
                depth: deskDepthPt.depth,
                node: renderDesk3D(
                    st.x,
                    st.z,
                    1.28,
                    0.66,
                    0.68,
                    camera,
                    time >= st.receiveTime,
                ),
            });
        }
        const studentItem = renderStudent3D(st, camera, time);
        if (studentItem) renderables.push(studentItem);

        // 3D Parabolic Flying Exam Paper
        if (time >= st.receiveTime - 0.52 && time < st.receiveTime) {
            const u = smoothstep((time - (st.receiveTime - 0.52)) / 0.52);
            const px = lerp(teacher.pos.x, st.x, u);
            const pz = lerp(teacher.pos.z, st.z, u);
            const py = lerp(1.15, 0.72, u) + Math.sin(u * Math.PI) * 0.65;
            const paperFlyQ = projectQuad(
                [
                    { x: px - 0.18, y: py, z: pz - 0.12 },
                    { x: px + 0.18, y: py + 0.04, z: pz - 0.1 },
                    { x: px + 0.16, y: py - 0.02, z: pz + 0.14 },
                    { x: px - 0.2, y: py - 0.04, z: pz + 0.12 },
                ],
                camera,
            );
            if (paperFlyQ.visible) {
                renderables.push({
                    key: `fly-paper-${st.id}`,
                    depth: paperFlyQ.avgDepth - 0.1,
                    node: (
                        <polygon
                            points={paperFlyQ.pointsStr}
                            fill="#FFFFFF"
                            stroke={INK}
                            strokeWidth="1.4"
                        />
                    ),
                });
            }
        }
    }

    const teacherItem = renderTeacher3D(camera, time);
    if (teacherItem) renderables.push(teacherItem);

    renderables.sort((a, b) => b.depth - a.depth);

    const hasOrbitOffset =
        Math.abs(orbitYaw) > 0.5 || Math.abs(orbitPitch) > 0.5;
    const normalizedYaw = (((Math.round(orbitYaw) % 360) + 360) % 360);

    return (
        <section className="w-full max-w-5xl mx-auto pt-6 space-y-5 text-left select-none">
            <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
                {/* Cinema Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-slate-200 pb-3.5">
                    <div>
                        <div className="flex items-center gap-2">
                            <Film className="w-4 h-4 text-brand-500" />
                            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-brand-600 dark:text-brand-300 tracking-tight">
                                Phim Ngắn 3D: Giờ Phát Đề Lớp Học.
                            </h2>
                        </div>
                        <p className="font-note text-base text-slate-500 dark:text-slate-400">
                            Xoay tự do 360° · Đầu nhân vật đổi mặt trước/nghiêng/sau
                            theo góc máy · Chữ bảng bám phẳng 3D ✎
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-brand-50 text-[11px] font-mono font-bold text-brand-700 dark:text-brand-300">
                            {activeShotLabel}
                        </span>
                        {hasOrbitOffset && (
                            <button
                                type="button"
                                onClick={() => {
                                    setOrbitYaw(0);
                                    setOrbitPitch(0);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                                <RotateCcw className="w-3 h-3" />
                                <span>Đặt lại ({normalizedYaw}°)</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* 16:9 Interactive 3D Cinema Viewport (Full 360° Drag to Orbit!) */}
                <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 bg-bg-base cursor-grab active:cursor-grabbing"
                >
                    <svg
                        viewBox="0 0 960 540"
                        className="w-full h-full block"
                        role="img"
                        aria-label="Phim ngắn 3D lớp học 10 học sinh thầy giáo phát đề xoay 360 độ"
                    >
                        <defs>
                            <linearGradient id="skyOutdoor" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#CBE8F6" />
                                <stop offset="100%" stopColor="#E9F6EE" />
                            </linearGradient>
                            <clipPath id="win1Clip">
                                {win1Q && win1Q.visible && (
                                    <polygon points={win1Q.pointsStr} />
                                )}
                            </clipPath>
                            <clipPath id="win2Clip">
                                {win2Q && win2Q.visible && (
                                    <polygon points={win2Q.pointsStr} />
                                )}
                            </clipPath>
                            <clipPath id="boardSlateClip">
                                {boardSlateQ && boardSlateQ.visible && (
                                    <polygon points={boardSlateQ.pointsStr} />
                                )}
                            </clipPath>
                        </defs>

                        <rect x="0" y="0" width="960" height="540" fill="var(--bg-surface)" />

                        {/* ── 3D FLOOR & WOODEN PLANKS ── */}
                        {floorQuad.visible && (
                            <g>
                                <polygon
                                    points={floorQuad.pointsStr}
                                    fill="#F4EDE2"
                                    stroke={INK}
                                    strokeWidth="1.6"
                                />
                                {[-3.5, -1.75, 0, 1.75, 3.5].map((fx) => {
                                    const a = project3D({ x: fx, y: 0, z: -4.8 }, camera);
                                    const b = project3D({ x: fx, y: 0, z: 6.2 }, camera);
                                    if (!a.visible || !b.visible) return null;
                                    return (
                                        <line
                                            key={fx}
                                            x1={a.x}
                                            y1={a.y}
                                            x2={b.x}
                                            y2={b.y}
                                            stroke="#D6C6B2"
                                            strokeWidth="1"
                                            opacity="0.7"
                                        />
                                    );
                                })}
                                {sunPatch1.visible && (
                                    <polygon
                                        points={sunPatch1.pointsStr}
                                        fill="#FFF7D6"
                                        opacity="0.55"
                                    />
                                )}
                                {sunPatch2.visible && (
                                    <polygon
                                        points={sunPatch2.pointsStr}
                                        fill="#FFF7D6"
                                        opacity="0.55"
                                    />
                                )}
                            </g>
                        )}

                        {/* ── 4 BACKFACE-CULLED WALLS (Never block camera on 360° spin!) ── */}
                        {frontWallQuad && frontWallQuad.visible && (
                            <polygon
                                points={frontWallQuad.pointsStr}
                                fill="#F7F8F5"
                                stroke={INK}
                                strokeWidth="1.6"
                            />
                        )}
                        {backWallQuad && backWallQuad.visible && (
                            <polygon
                                points={backWallQuad.pointsStr}
                                fill="#F3F5F2"
                                stroke={INK}
                                strokeWidth="1.6"
                            />
                        )}
                        {leftWallQuad && leftWallQuad.visible && (
                            <polygon
                                points={leftWallQuad.pointsStr}
                                fill="#EEF3EF"
                                stroke={INK}
                                strokeWidth="1.6"
                            />
                        )}
                        {rightWallQuad && rightWallQuad.visible && (
                            <polygon
                                points={rightWallQuad.pointsStr}
                                fill="#EFF4F0"
                                stroke={INK}
                                strokeWidth="1.5"
                            />
                        )}

                        {/* ── OUTDOOR TREES, CLOUDS & FLOWERS THROUGH LEFT WINDOWS ── */}
                        {showLeftWall &&
                            [
                                { q: win1Q, clip: "url(#win1Clip)", key: "w1", zMid: -1.5 },
                                { q: win2Q, clip: "url(#win2Clip)", key: "w2", zMid: 3.2 },
                            ].map(({ q, clip, key, zMid }) => {
                                if (!q || !q.visible) return null;
                                const mullTop = project3D({ x: -5.15, y: 2.9, z: zMid }, camera);
                                const mullBot = project3D({ x: -5.15, y: 1.0, z: zMid }, camera);
                                return (
                                    <g key={key}>
                                        <polygon points={q.pointsStr} fill="url(#skyOutdoor)" />
                                        <g clipPath={clip}>
                                            {(() => {
                                                const cp = project3D(
                                                    {
                                                        x: -7.5,
                                                        y: 2.55,
                                                        z: zMid + Math.sin(time * 0.35) * 1.1,
                                                    },
                                                    camera,
                                                );
                                                return cp.visible ? (
                                                    <ellipse
                                                        cx={cp.x}
                                                        cy={cp.y}
                                                        rx={cp.scale * 0.7}
                                                        ry={cp.scale * 0.25}
                                                        fill="#FFFFFF"
                                                        opacity="0.85"
                                                    />
                                                ) : null;
                                            })()}

                                            {outdoorTrees.map((tr, ti) => {
                                                const base = project3D({ x: tr.x, y: 0.4, z: tr.z }, camera);
                                                const top = project3D(
                                                    {
                                                        x: tr.x,
                                                        y: tr.h,
                                                        z: tr.z + breeze * (ti % 2 === 0 ? 1 : -1),
                                                    },
                                                    camera,
                                                );
                                                if (!base.visible || !top.visible) return null;
                                                return (
                                                    <g key={ti}>
                                                        <line
                                                            x1={base.x}
                                                            y1={base.y}
                                                            x2={top.x}
                                                            y2={top.y}
                                                            stroke="#8C6B4F"
                                                            strokeWidth={Math.max(3, base.scale * 0.14)}
                                                            strokeLinecap="round"
                                                        />
                                                        <circle
                                                            cx={top.x}
                                                            cy={top.y}
                                                            r={Math.max(10, top.scale * tr.r)}
                                                            fill={tr.color}
                                                            stroke="#395953"
                                                            strokeWidth="1.4"
                                                        />
                                                    </g>
                                                );
                                            })}

                                            {outdoorFlowers.map((fl, fi) => {
                                                const stemB = project3D({ x: fl.x, y: 0.9, z: fl.z }, camera);
                                                const head = project3D(
                                                    { x: fl.x, y: 1.38, z: fl.z + breeze * 0.6 },
                                                    camera,
                                                );
                                                if (!stemB.visible || !head.visible) return null;
                                                return (
                                                    <g key={fi}>
                                                        <line x1={stemB.x} y1={stemB.y} x2={head.x} y2={head.y} stroke="#4B726B" strokeWidth="2" />
                                                        <circle cx={head.x} cy={head.y} r={Math.max(4, head.scale * 0.13)} fill={fl.color} stroke={INK} strokeWidth="1.1" />
                                                        <circle cx={head.x} cy={head.y} r={Math.max(1.5, head.scale * 0.05)} fill="#FFFFFF" />
                                                    </g>
                                                );
                                            })}
                                        </g>
                                        <polygon points={q.pointsStr} fill="none" stroke="#8C6B4F" strokeWidth="4" />
                                        {mullTop.visible && mullBot.visible && (
                                            <line x1={mullTop.x} y1={mullTop.y} x2={mullBot.x} y2={mullBot.y} stroke="#8C6B4F" strokeWidth="2.5" />
                                        )}
                                    </g>
                                );
                            })}

                        {/* ── FRONT CHALKBOARD WITH TRUE 3D AFFINE-MAPPED CHALK TEXT & GRAPH ── */}
                        {showFrontWall && boardFrameQ && boardFrameQ.visible && (
                            <g>
                                <polygon
                                    points={boardFrameQ.pointsStr}
                                    fill="#9B7454"
                                    stroke={INK}
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                                {boardSlateQ && boardSlateQ.visible && (
                                    <polygon points={boardSlateQ.pointsStr} fill="#234238" />
                                )}
                                {boardTextMatrix && (
                                    <g clipPath="url(#boardSlateClip)">
                                        <g transform={boardTextMatrix}>
                                            <text
                                                x="180"
                                                y="24"
                                                textAnchor="middle"
                                                fill="#F6DC9D"
                                                fontSize="14"
                                                fontWeight="700"
                                                fontFamily="var(--font-mono)"
                                            >
                                                KIỂM TRA TOÁN 45 PHÚT
                                            </text>
                                            <line
                                                x1="44"
                                                y1="33"
                                                x2="316"
                                                y2="33"
                                                stroke="#F4F7F5"
                                                strokeOpacity="0.3"
                                                strokeWidth="1.2"
                                                strokeDasharray="4 4"
                                            />
                                            <text
                                                x="98"
                                                y="58"
                                                textAnchor="middle"
                                                fill="#F4F7F5"
                                                fontSize="13"
                                                fontFamily="var(--font-mono)"
                                            >
                                                y = x³ - 3x
                                            </text>
                                            <text
                                                x="98"
                                                y="80"
                                                textAnchor="middle"
                                                fill="#A9DFC4"
                                                fontSize="12"
                                                fontFamily="var(--font-mono)"
                                            >
                                                ∫ sin(x)dx = 2
                                            </text>
                                            {/* Chalk Cubic Curve on Right Half */}
                                            <path
                                                d="M 218 82 L 320 82 M 268 92 L 268 40"
                                                stroke="#F4F7F5"
                                                strokeOpacity="0.55"
                                                strokeWidth="1.2"
                                            />
                                            <path
                                                d="M 228 86 C 242 46, 256 46, 268 64 C 280 82, 294 82, 308 44"
                                                fill="none"
                                                stroke="#A9DFC4"
                                                strokeWidth="2.2"
                                                strokeLinecap="round"
                                            />
                                        </g>
                                    </g>
                                )}
                            </g>
                        )}

                        {/* Ticking Wall Clock */}
                        {showFrontWall && clockPos && clockPos.visible && (
                            <g
                                transform={`translate(${clockPos.x.toFixed(1)}, ${clockPos.y.toFixed(1)}) scale(${(clockPos.scale / 68).toFixed(3)})`}
                            >
                                <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
                                <line x1="0" y1="0" x2="0" y2="-8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                                <line
                                    x1="0"
                                    y1="0"
                                    x2={(Math.sin(time * 0.8) * 9).toFixed(1)}
                                    y2={(-Math.cos(time * 0.8) * 9).toFixed(1)}
                                    stroke="var(--note-coral)"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                />
                            </g>
                        )}

                        {/* ── DEPTH-SORTED 3D WORLD ── */}
                        {renderables.map((item) => (
                            <React.Fragment key={item.key}>
                                {item.node}
                            </React.Fragment>
                        ))}
                    </svg>

                    {/* Top-Left Drag Orbit Hint */}
                    <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-bg-card/90 backdrop-blur-xs border border-slate-200 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        <Move3d className="w-3.5 h-3.5 text-brand-500" />
                        <span>Kéo chuột xoay 360° tự do</span>
                    </div>

                    {/* Top-Right Timecode Badge */}
                    <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/80 text-white font-mono text-[10px] font-bold">
                        {time.toFixed(1)}s / {FILM_DURATION.toFixed(0)}s · Đã
                        phát {10 - teacher.papersLeft}/10 đề
                    </div>
                </div>

                {/* Camera Angle Switcher */}
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                        <Camera className="w-3.5 h-3.5" />
                        Góc quay:
                    </span>
                    {CAMERA_PRESETS.map((preset) => {
                        const active = cameraPreset === preset.id;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                title={preset.shortDesc}
                                onClick={() => {
                                    setCameraPreset(preset.id);
                                    setOrbitYaw(0);
                                    setOrbitPitch(0);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    active
                                        ? "bg-brand-500 text-white border-brand-500"
                                        : "bg-bg-base text-slate-600 dark:text-slate-300 border-slate-200 hover:border-brand-300"
                                }`}
                            >
                                {preset.label}
                            </button>
                        );
                    })}
                </div>

                {/* Film Timeline Scrubber & Speed Controls */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                        type="button"
                        onClick={() => setPlaying((p) => !p)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all cursor-pointer shrink-0"
                    >
                        {playing ? (
                            <>
                                <Pause className="w-3.5 h-3.5" />
                                <span>Tạm dừng</span>
                            </>
                        ) : (
                            <>
                                <Play className="w-3.5 h-3.5" />
                                <span>Phát phim</span>
                            </>
                        )}
                    </button>

                    <input
                        type="range"
                        min={0}
                        max={FILM_DURATION}
                        step={0.05}
                        value={time}
                        onChange={(e) => setTime(Number(e.target.value))}
                        className="flex-1 min-w-[160px] accent-brand-500 cursor-pointer"
                        aria-label="Thanh tua thời gian phim"
                    />

                    <div className="flex items-center gap-1">
                        {([0.5, 1, 1.5] as const).map((sp) => (
                            <button
                                key={sp}
                                type="button"
                                onClick={() => setSpeed(sp)}
                                className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${
                                    speed === sp
                                        ? "bg-brand-500 text-white border-brand-500"
                                        : "bg-bg-base text-slate-500 border-slate-200"
                                }`}
                            >
                                {sp}x
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ═══ COLLAPSIBLE SKILL DOCUMENTATION (HIDDEN BY DEFAULT!) ═══ */}
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <button
                    type="button"
                    onClick={() => setShowSkillDoc((v) => !v)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                    <div className="flex items-center gap-2.5">
                        <BookOpen className="w-4 h-4 text-brand-500 shrink-0" />
                        <div>
                            <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100">
                                Tài liệu Skill:{" "}
                                <code className="font-mono text-brand-600 dark:text-brand-300">
                                    doodle-3d-film-stage
                                </code>
                            </span>
                            <span className="block text-[11px] text-slate-400 font-medium">
                                .agents/skills/doodle-3d-film-stage/SKILL.md ·
                                Nhấn để {showSkillDoc ? "ẩn" : "xem chi tiết"}
                            </span>
                        </div>
                    </div>
                    {showSkillDoc ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                </button>

                <AnimatePresence initial={false}>
                    {showSkillDoc && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden border-t border-dashed border-slate-200"
                        >
                            <div className="p-5 sm:p-6 bg-bg-base text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-4 leading-relaxed">
                                <div>
                                    <h3 className="font-black text-slate-900 dark:text-slate-100 mb-1">
                                        1. Xoay 360° &amp; Near-Plane Clipping (<code>src/lib/classroom3d.ts</code>)
                                    </h3>
                                    <ul className="list-disc pl-5 space-y-1 text-xs">
                                        <li>Góc <code>orbitYaw</code> không giới hạn (xoay tròn 360° liên tục), kết hợp cắt đa giác mặt phẳng gần (Sutherland-Hodgman <code>camZ &gt;= 0.25</code>) và backface culling 4 bức tường để không bị che máy quay hay mất sàn/tường.</li>
                                        <li>Đo chiều sâu nhân vật theo tâm thân <code>(y = 0.72)</code> thay vì bàn chân để không bao giờ bị biến mất khi quay sát bàn học.</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="font-black text-slate-900 dark:text-slate-100 mb-1">
                                        2. Đầu Nhân Vật 3 Góc Nhìn (Trước / Nghiêng / Sau Đầu)
                                    </h3>
                                    <ul className="list-disc pl-5 space-y-1 text-xs">
                                        <li>Hàm <code>computeCharacterView</code> tính tích vô hướng giữa hướng nhìn 3D của nhân vật và vector hướng về camera.</li>
                                        <li>Nhìn từ phía sau (<code>frontDot &lt; -0.22</code>) chỉ hiển thị phần tóc sau gáy (không lộ mặt); góc nghiêng hiện nửa mặt 3/4; góc trước hiện đầy đủ mắt, kính, nụ cười.</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="font-black text-slate-900 dark:text-slate-100 mb-1">
                                        3. Chữ &amp; Đồ Thị Bám Phẳng 3D Trên Bảng (<code>computePlaneAffineMatrix</code>)
                                    </h3>
                                    <ul className="list-disc pl-5 space-y-1 text-xs">
                                        <li>Tính ma trận affine SVG <code>matrix(a, b, c, d, e, f)</code> từ 3 góc 3D của bảng xanh để toàn bộ chữ phấn &amp; đồ thị nghiêng, co giãn theo đúng mặt phẳng bảng khi xoay camera 360°.</li>
                                    </ul>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}
