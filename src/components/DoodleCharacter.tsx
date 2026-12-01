import React, { useEffect, useState } from "react";
import {
    solveDoodleSkeleton,
    DoodleMotion,
    DoodleHair,
    DoodleExpression,
    DoodleHeadwear,
    DoodleOutfit,
    DoodleProp,
    Vec2,
} from "../lib/doodleRig";

export interface DoodleCharacterProps {
    hair?: DoodleHair;
    expression?: DoodleExpression;
    headwear?: DoodleHeadwear;
    outfit?: DoodleOutfit;
    outfitColor?: string;
    prop?: DoodleProp;
    glasses?: boolean;
    motion?: DoodleMotion;
    headVariant?: 0 | 1 | 2;
    size?: number;
    showSkeleton?: boolean;
    paused?: boolean;
    className?: string;
}

const INK = "var(--text-primary)";
const PAPER = "var(--bg-card)";

function LimbPath({
    a,
    b,
    c,
    outerWidth,
    innerWidth,
}: {
    a: Vec2;
    b: Vec2;
    c: Vec2;
    outerWidth: number;
    innerWidth: number;
}) {
    const d = `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} Q ${b.x.toFixed(2)} ${b.y.toFixed(2)} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`;
    return (
        <g>
            <path
                d={d}
                fill="none"
                stroke={INK}
                strokeWidth={outerWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d={d}
                fill="none"
                stroke={PAPER}
                strokeWidth={innerWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    );
}

function OrganicShoe({ foot, dir }: { foot: Vec2; dir: 1 | -1 }) {
    const x = foot.x;
    const y = foot.y;
    return (
        <path
            d={`M ${(x - 2 * dir).toFixed(1)} ${(y - 2).toFixed(1)} C ${(x + 9 * dir).toFixed(1)} ${(y - 3).toFixed(1)}, ${(x + 10 * dir).toFixed(1)} ${(y + 4.5).toFixed(1)}, ${(x - 1 * dir).toFixed(1)} ${(y + 4).toFixed(1)} C ${(x - 4.5 * dir).toFixed(1)} ${(y + 3.5).toFixed(1)}, ${(x - 4.5 * dir).toFixed(1)} ${(y - 1).toFixed(1)}, ${(x - 2 * dir).toFixed(1)} ${(y - 2).toFixed(1)} Z`}
            fill={PAPER}
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
        />
    );
}

function OrganicHand({ hand }: { hand: Vec2 }) {
    const x = hand.x;
    const y = hand.y;
    return (
        <path
            d={`M ${(x - 3.2).toFixed(1)} ${(y - 2.4).toFixed(1)} C ${(x - 4).toFixed(1)} ${(y + 3.2).toFixed(1)}, ${(x + 4).toFixed(1)} ${(y + 3.5).toFixed(1)}, ${(x + 3.2).toFixed(1)} ${(y - 2).toFixed(1)} C ${(x + 2).toFixed(1)} ${(y - 4.2).toFixed(1)}, ${(x - 2).toFixed(1)} ${(y - 4.2).toFixed(1)}, ${(x - 3.2).toFixed(1)} ${(y - 2.4).toFixed(1)} Z`}
            fill={PAPER}
            stroke={INK}
            strokeWidth="1.8"
        />
    );
}

function HandProp({
    prop,
    hand,
    angleDeg,
}: {
    prop: DoodleProp;
    hand: Vec2;
    angleDeg: number;
}) {
    if (prop === "none") return null;
    // Slight natural upright bias so props look comfortably held in the hand
    const rot = angleDeg * 0.25;
    return (
        <g
            transform={`translate(${hand.x.toFixed(2)}, ${hand.y.toFixed(2)}) rotate(${rot.toFixed(1)})`}
        >
            {prop === "candy" && (
                <g>
                    {/* Lollipop stick anchored right in palm (0,0) */}
                    <line
                        x1="0"
                        y1="2"
                        x2="2"
                        y2="-18"
                        stroke={INK}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                    {/* Colorful swirl candy head */}
                    <path
                        d="M 2 -34 C -8 -34, -10 -18, 2 -17 C 13 -16, 13 -34, 2 -34 Z"
                        fill="#FF7B89"
                        stroke={INK}
                        strokeWidth="2"
                    />
                    <path
                        d="M 2 -25 C 2 -28, 6 -28, 6 -25 C 6 -21, -2 -21, -2 -26 C -2 -31, 8 -32, 9 -25"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                    />
                </g>
            )}

            {prop === "pointer" && (
                <g>
                    <line
                        x1="-2"
                        y1="3"
                        x2="22"
                        y2="-24"
                        stroke="var(--note-coral)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <circle cx="23" cy="-25" r="2.2" fill="var(--note-coral)" />
                </g>
            )}

            {prop === "book" && (
                <g transform="translate(2, -8) rotate(-8)">
                    <path
                        d="M -10 -8 L 10 -10 L 12 10 L -8 12 Z"
                        fill="#88BDA4"
                        stroke={INK}
                        strokeWidth="1.9"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M -6 -6 L 7 -7.5 M -5 0 L 6 -1.5"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />
                </g>
            )}

            {prop === "chalk" && (
                <rect
                    x="-1"
                    y="-12"
                    width="5.5"
                    height="14"
                    rx="2"
                    transform="rotate(24)"
                    fill="#FCD22D"
                    stroke={INK}
                    strokeWidth="1.7"
                />
            )}

            {prop === "balloon" && (
                <g>
                    <path
                        d="M 0 0 Q 4 -14 2 -28"
                        fill="none"
                        stroke={INK}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 2 -28 C -10 -30, -12 -52, 2 -54 C 16 -52, 14 -30, 2 -28 Z"
                        fill="#FF9AA2"
                        stroke={INK}
                        strokeWidth="2"
                    />
                    <path
                        d="M -2 -46 C -4 -42, -4 -38, -2 -36"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                    />
                </g>
            )}

            {prop === "star-wand" && (
                <g>
                    <line
                        x1="0"
                        y1="2"
                        x2="6"
                        y2="-22"
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 6 -34 L 9 -26 L 17 -26 L 11 -21 L 13 -13 L 6 -18 L -1 -13 L 1 -21 L -5 -26 L 3 -26 Z"
                        fill="#FCD22D"
                        stroke={INK}
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                    />
                </g>
            )}
        </g>
    );
}

/**
 * Composable, Forward-Kinematics rigged Doodle Character.
 * Every limb, head, headwear, and hand-held prop is mathematically locked to its parent joint.
 */
export default function DoodleCharacter({
    hair = "ponytail",
    expression = "happy",
    headwear = "none",
    outfit = "dress",
    outfitColor = "#FCD22D",
    prop = "none",
    glasses = false,
    motion = "idle",
    headVariant = 0,
    size = 180,
    showSkeleton = false,
    paused = false,
    className = "",
}: DoodleCharacterProps) {
    const [time, setTime] = useState(0);
    const [isBlinking, setIsBlinking] = useState(false);

    // Smooth rAF loop driving the FK solver
    useEffect(() => {
        if (paused) return;
        const reduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) return;

        let rafId = 0;
        const start = performance.now();
        const tick = (now: number) => {
            setTime((now - start) / 1000);
            rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [paused]);

    // Natural periodic blinking
    useEffect(() => {
        let timer = 0;
        const schedule = () => {
            timer = window.setTimeout(() => {
                setIsBlinking(true);
                window.setTimeout(() => {
                    setIsBlinking(false);
                    schedule();
                }, 140);
            }, 2400 + Math.random() * 2400);
        };
        schedule();
        return () => window.clearTimeout(timer);
    }, []);

    const pose = solveDoodleSkeleton(motion, time);

    // Organic hand-drawn Bezier head contours (NO geometric circles or ellipses!)
    const headPaths = [
        "M -2 1 C -16 1, -26 -8, -25 -22 C -24 -35, -14 -44, 0 -44 C 14 -44, 25 -35, 25 -21 C 25 -8, 15 1, -2 1 Z",
        "M 0 1 C -15 0, -25 -9, -24 -23 C -23 -35, -12 -43, 1 -43 C 15 -43, 24 -34, 24 -21 C 24 -9, 14 1, 0 1 Z",
        "M -1 1 C -17 1, -26 -9, -25 -21 C -24 -34, -13 -44, 1 -43 C 15 -42, 25 -33, 24 -20 C 23 -7, 14 1, -1 1 Z",
    ];

    const hideEars = hair === "wavy" || hair === "curly-cloud" || hair === "bob";

    return (
        <svg
            width={size}
            height={size * 1.15}
            viewBox="-76 -78 152 175"
            className={`overflow-visible select-none ${className}`}
            role="img"
            aria-label="Nhân vật vẽ tay với hệ khớp xương cố định"
        >
            {/* Soft Ground Shadow reacting subtly to jump height */}
            <ellipse
                cx={pose.pelvis.x}
                cy="66"
                rx={Math.max(16, 28 - (26 - pose.pelvis.y) * 0.5)}
                ry="4.5"
                fill={INK}
                opacity={Math.max(0.04, 0.1 - (26 - pose.pelvis.y) * 0.002)}
            />

            {/* ═══ 1. LEGS (Locked to HipL / HipR via FK) ═══ */}
            <LimbPath
                a={pose.hipL}
                b={pose.kneeL}
                c={pose.footL}
                outerWidth={5.6}
                innerWidth={2.3}
            />
            <OrganicShoe foot={pose.footL} dir={-1} />

            <LimbPath
                a={pose.hipR}
                b={pose.kneeR}
                c={pose.footR}
                outerWidth={5.6}
                innerWidth={2.3}
            />
            <OrganicShoe foot={pose.footR} dir={1} />

            {/* ═══ 2. BACK ARM (Left Arm Locked to ShoulderL via FK) ═══ */}
            <LimbPath
                a={pose.shoulderL}
                b={pose.elbowL}
                c={pose.handL}
                outerWidth={5.2}
                innerWidth={2.1}
            />
            <OrganicHand hand={pose.handL} />

            {/* ═══ 3. TORSO / OUTFIT (Anchored at Pelvis, Covers Shoulder & Hip Sockets) ═══ */}
            <g
                transform={`translate(${pose.pelvis.x.toFixed(2)}, ${pose.pelvis.y.toFixed(2)}) rotate(${pose.torsoAngleDeg.toFixed(2)})`}
            >
                {outfit === "dress" && (
                    <g>
                        <path
                            d="M -11 -29 L 11 -29 L 18 7 C 6 10, -6 10, -18 7 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M -15 -2 Q 0 1 15 -2"
                            fill="none"
                            stroke={INK}
                            strokeWidth="1.5"
                            opacity="0.6"
                        />
                    </g>
                )}

                {outfit === "shorts" && (
                    <g>
                        <path
                            d="M -12 -29 L 12 -29 L 15 6 L 3 6 L 0 -2 L -3 6 L -15 6 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        <line
                            x1="-13"
                            y1="-10"
                            x2="13"
                            y2="-10"
                            stroke={INK}
                            strokeWidth="1.8"
                        />
                    </g>
                )}

                {outfit === "romper" && (
                    <g>
                        <path
                            d="M -13 -29 L 13 -29 L 18 8 L 4 8 L 0 2 L -4 8 L -18 8 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx="0"
                            cy="-19"
                            r="2"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="1.4"
                        />
                        <circle
                            cx="0"
                            cy="-11"
                            r="2"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="1.4"
                        />
                    </g>
                )}

                {outfit === "tutu" && (
                    <path
                        d="M -9 -29 L 9 -29 L 10 -8 C 26 -6, 30 4, 18 6 C 8 7, -8 7, -18 6 C -30 4, -26 -6, -10 -8 Z"
                        fill={outfitColor}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                )}

                {outfit === "blouse-skirt" && (
                    <g>
                        {/* Pleated skirt */}
                        <path
                            d="M -11 -11 L 11 -11 L 19 9 C 6 12, -6 12, -19 9 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        {/* White collared blouse */}
                        <path
                            d="M -12 -29 L 12 -29 L 12 -11 L -12 -11 Z"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        {/* Little bow tie at collar */}
                        <path
                            d="M -6 -29 L 0 -22 L 6 -29"
                            fill="none"
                            stroke={INK}
                            strokeWidth="1.7"
                        />
                        <path
                            d="M 0 -22 L -5 -17 M 0 -22 L 5 -17"
                            stroke="var(--note-coral)"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                    </g>
                )}
            </g>

            {/* ═══ 4. FRONT ARM + HAND-HELD PROP (Locked to ShoulderR -> HandR via FK) ═══ */}
            <LimbPath
                a={pose.shoulderR}
                b={pose.elbowR}
                c={pose.handR}
                outerWidth={5.2}
                innerWidth={2.1}
            />
            <HandProp
                prop={prop}
                hand={pose.handR}
                angleDeg={pose.handRAngleDeg}
            />
            <OrganicHand hand={pose.handR} />

            {/* ═══ 5. ORGANIC BEZIER HEAD + HAIR + FACE + HEADWEAR (Locked to Neck via FK) ═══ */}
            <g
                transform={`translate(${pose.neck.x.toFixed(2)}, ${pose.neck.y.toFixed(2)}) rotate(${pose.headAngleDeg.toFixed(2)})`}
            >
                {/* BACK HAIR LAYER */}
                {hair === "ponytail" && (
                    <path
                        d="M 20 -30 C 38 -32, 46 -12, 36 6 C 32 10, 24 8, 24 1 C 28 -8, 28 -18, 20 -24 Z"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                )}
                {hair === "twin-pigtails" && (
                    <g>
                        <path
                            d="M -23 -20 C -36 -18, -40 -4, -30 2 C -24 0, -22 -10, -23 -20 Z"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <path
                            d="M 23 -20 C 36 -18, 40 -4, 30 2 C 24 0, -22 -10, 23 -20 Z"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2"
                        />
                    </g>
                )}
                {hair === "bob" && (
                    <path
                        d="M -23 -22 L -30 -3 C -18 2, 18 2, 30 -3 L 23 -22 Z"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                )}
                {hair === "wavy" && (
                    <path
                        d="M -22 -36 C -37 -30, -39 -10, -30 -2 C -22 3, 22 3, 30 -2 C 39 -10, 37 -30, 22 -36 C 14 -48, -14 -48, -22 -36 Z"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                )}
                {hair === "curly-cloud" && (
                    <path
                        d="M -20 -36 C -35 -36, -39 -14, -24 -8 C -20 -2, 20 -2, 24 -8 C 39 -14, 35 -36, 20 -36 C 12 -51, -12 -51, -20 -36 Z"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                    />
                )}

                {/* EARS */}
                {!hideEars && (
                    <>
                        <path
                            d="M -23 -24 C -29 -26, -30 -16, -23 -16"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M 23 -24 C 29 -26, 30 -16, 23 -16"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </>
                )}

                {/* ORGANIC HAND-DRAWN BEZIER HEAD */}
                <path
                    d={headPaths[headVariant]}
                    fill={PAPER}
                    stroke={INK}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                />

                {/* FRONT HAIR / BANGS */}
                {(hair === "ponytail" ||
                    hair === "twin-pigtails" ||
                    hair === "bob" ||
                    hair === "wavy") && (
                    <path
                        d="M -23 -26 C -11 -31, -2 -36, 0 -43 C 3 -36, 12 -31, 23 -26"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                )}
                {hair === "spiky" && (
                    <path
                        d="M -23 -28 L -28 -39 L -17 -36 L -19 -48 L -8 -41 L -1 -52 L 6 -42 L 16 -48 L 16 -37 L 27 -39 L 23 -28"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinejoin="round"
                    />
                )}
                {hair === "tufts" && (
                    <path
                        d="M -4 -43 C -4 -50, -1 -54, 2 -55 M 0 -43 C 3 -49, 8 -52, 12 -51 M 4 -42 C 9 -46, 14 -46, 17 -44"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                )}

                {/* OPTIONAL ROUND GLASSES */}
                {glasses && (
                    <g>
                        <circle
                            cx="-9.5"
                            cy="-22"
                            r="8.5"
                            fill={PAPER}
                            fillOpacity="0.45"
                            stroke={INK}
                            strokeWidth="1.8"
                        />
                        <circle
                            cx="9.5"
                            cy="-22"
                            r="8.5"
                            fill={PAPER}
                            fillOpacity="0.45"
                            stroke={INK}
                            strokeWidth="1.8"
                        />
                        <line
                            x1="-1"
                            y1="-22"
                            x2="1"
                            y2="-22"
                            stroke={INK}
                            strokeWidth="1.8"
                        />
                    </g>
                )}

                {/* EXPRESSION + BLINK */}
                <g>
                    {isBlinking && expression !== "closed-smile" ? (
                        <>
                            <line
                                x1="-12"
                                y1="-22"
                                x2="-6"
                                y2="-22"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                            <line
                                x1="6"
                                y1="-22"
                                x2="12"
                                y2="-22"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </>
                    ) : expression === "excited" ? (
                        <>
                            <path
                                d="M -12 -25 L -7 -22 L -12 -19"
                                fill="none"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M 12 -25 L 7 -22 L 12 -19"
                                fill="none"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </>
                    ) : expression === "closed-smile" ? (
                        <>
                            <path
                                d="M -13 -22 Q -9 -18 -5 -22"
                                fill="none"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                            <path
                                d="M 5 -22 Q 9 -18 13 -22"
                                fill="none"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </>
                    ) : expression === "wink" ? (
                        <>
                            <line
                                x1="-9"
                                y1="-24"
                                x2="-9"
                                y2="-20"
                                stroke={INK}
                                strokeWidth="2.4"
                                strokeLinecap="round"
                            />
                            <path
                                d="M 6 -22 Q 10 -25 13 -21"
                                fill="none"
                                stroke={INK}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </>
                    ) : (
                        <>
                            <line
                                x1="-9"
                                y1="-24"
                                x2="-9"
                                y2="-20"
                                stroke={INK}
                                strokeWidth="2.4"
                                strokeLinecap="round"
                            />
                            <line
                                x1="9"
                                y1="-24"
                                x2="9"
                                y2="-20"
                                stroke={INK}
                                strokeWidth="2.4"
                                strokeLinecap="round"
                            />
                        </>
                    )}

                    {/* Mouth */}
                    {expression === "surprised" ? (
                        <ellipse
                            cx="0"
                            cy="-12"
                            rx="3"
                            ry="3.8"
                            fill="none"
                            stroke={INK}
                            strokeWidth="2"
                        />
                    ) : expression === "thinking" ? (
                        <path
                            d="M -6 -12 Q 0 -14 7 -11"
                            fill="none"
                            stroke={INK}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    ) : (
                        <path
                            d="M -11 -14 C -5 -6, 5 -6, 11 -14"
                            fill="none"
                            stroke={INK}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    )}
                </g>

                {/* HEADWEAR (Locked to Head Frame!) */}
                {headwear === "crown" && (
                    <path
                        d="M -10 -42 L -13 -54 L -5 -48 L 0 -57 L 5 -48 L 13 -54 L 10 -42 Z"
                        fill="#FCD22D"
                        stroke={INK}
                        strokeWidth="1.9"
                        strokeLinejoin="round"
                    />
                )}
                {headwear === "beanie" && (
                    <g>
                        <path
                            d="M -22 -34 C -18 -54, 18 -54, 22 -34 C 10 -39, -10 -39, -22 -34 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <circle
                            cx="0"
                            cy="-53"
                            r="4"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="1.9"
                        />
                    </g>
                )}
                {headwear === "cap" && (
                    <g>
                        <path
                            d="M -16 -38 C -12 -55, 18 -55, 22 -35 C 10 -40, -6 -40, -16 -38 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <path
                            d="M -16 -38 C -28 -40, -32 -33, -18 -32 Z"
                            fill={outfitColor}
                            stroke={INK}
                            strokeWidth="1.9"
                        />
                    </g>
                )}
                {headwear === "headband" && (
                    <path
                        d="M -23 -28 C -18 -46, 18 -46, 23 -28 C 12 -36, -12 -36, -23 -28 Z"
                        fill={outfitColor}
                        stroke={INK}
                        strokeWidth="1.9"
                    />
                )}
                {headwear === "grad-cap" && (
                    <g>
                        <polygon
                            points="0,-58 -24,-48 0,-39 24,-48"
                            fill="#28403C"
                            stroke={INK}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M -12 -43 L -12 -36 C -4 -33, 4 -33, 12 -36 L 12 -43"
                            fill="#28403C"
                            stroke={INK}
                            strokeWidth="1.8"
                        />
                        <line
                            x1="20"
                            y1="-47"
                            x2="22"
                            y2="-32"
                            stroke="#FCD22D"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </g>
                )}
            </g>

            {/* ═══ OPTIONAL FK SKELETON DEBUG OVERLAY ═══ */}
            {showSkeleton && (
                <g opacity="0.85">
                    <line
                        x1={pose.pelvis.x}
                        y1={pose.pelvis.y}
                        x2={pose.neck.x}
                        y2={pose.neck.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.shoulderL.x}
                        y1={pose.shoulderL.y}
                        x2={pose.elbowL.x}
                        y2={pose.elbowL.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.elbowL.x}
                        y1={pose.elbowL.y}
                        x2={pose.handL.x}
                        y2={pose.handL.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.shoulderR.x}
                        y1={pose.shoulderR.y}
                        x2={pose.elbowR.x}
                        y2={pose.elbowR.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.elbowR.x}
                        y1={pose.elbowR.y}
                        x2={pose.handR.x}
                        y2={pose.handR.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.hipL.x}
                        y1={pose.hipL.y}
                        x2={pose.kneeL.x}
                        y2={pose.kneeL.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.kneeL.x}
                        y1={pose.kneeL.y}
                        x2={pose.footL.x}
                        y2={pose.footL.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.hipR.x}
                        y1={pose.hipR.y}
                        x2={pose.kneeR.x}
                        y2={pose.kneeR.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    <line
                        x1={pose.kneeR.x}
                        y1={pose.kneeR.y}
                        x2={pose.footR.x}
                        y2={pose.footR.y}
                        stroke="#EF4444"
                        strokeWidth="1.5"
                    />
                    {[
                        pose.pelvis,
                        pose.neck,
                        pose.shoulderL,
                        pose.elbowL,
                        pose.handL,
                        pose.shoulderR,
                        pose.elbowR,
                        pose.handR,
                        pose.hipL,
                        pose.kneeL,
                        pose.footL,
                        pose.hipR,
                        pose.kneeR,
                        pose.footR,
                    ].map((pt, i) => (
                        <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="2.6"
                            fill="#22C55E"
                            stroke="#FFFFFF"
                            strokeWidth="1"
                        />
                    ))}
                </g>
            )}
        </svg>
    );
}
