import React, { useState } from "react";
import { motion } from "motion/react";

const INK = "var(--text-primary)";
const YELLOW = "#FCD22D";
const PAPER = "var(--bg-card)";

/**
 * Mathematically locked SVG skeletal joint.
 * Every limb / head drawn inside starts at local (0, 0), so rotating around
 * (0px, 0px) in view-box coordinates guarantees ZERO limb detachment at any angle.
 */
function Joint({
    x,
    y,
    rotate,
    duration = 2.4,
    delay = 0,
    children,
}: {
    x: number;
    y: number;
    rotate: number[];
    duration?: number;
    delay?: number;
    children: React.ReactNode;
}) {
    return (
        <g transform={`translate(${x}, ${y})`}>
            <motion.g
                animate={{ rotate }}
                transition={{
                    duration,
                    delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                style={{
                    transformBox: "view-box",
                    transformOrigin: "0px 0px",
                }}
            >
                {children}
            </motion.g>
        </g>
    );
}

/**
 * Hand-drawn organic Bezier head silhouette (NOT a geometric circle or ellipse).
 * Slightly fuller at the cheeks, gently asymmetrical chin & crown, with organic ear bumps.
 */
function OrganicHead({
    variant = 0,
    ears = true,
}: {
    variant?: 0 | 1 | 2;
    ears?: boolean;
}) {
    // 3 subtle hand-inked organic head contours centered around (0, -22) with neck at (0, 0)
    const headPaths = [
        "M -2 -1 C -16 -1, -26 -10, -25 -24 C -24 -37, -14 -45, 0 -45 C 14 -45, 25 -36, 25 -23 C 25 -10, 15 -1, -2 -1 Z",
        "M 0 -1 C -15 -2, -25 -11, -24 -25 C -23 -37, -12 -44, 1 -44 C 15 -44, 24 -35, 24 -23 C 24 -11, 14 -1, 0 -1 Z",
        "M -1 -1 C -17 -1, -26 -11, -25 -23 C -24 -36, -13 -45, 1 -44 C 15 -43, 25 -34, 24 -22 C 23 -9, 14 -1, -1 -1 Z",
    ];

    return (
        <g>
            {ears && (
                <>
                    <path
                        d="M -23 -25 C -29 -27, -30 -18, -23 -18"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 23 -25 C 29 -27, 30 -18, 23 -18"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                    />
                </>
            )}
            <path
                d={headPaths[variant]}
                fill={PAPER}
                stroke={INK}
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
        </g>
    );
}

/**
 * Expressive hand-drawn face variants matching the reference sheet.
 */
function DoodleFace({
    type = "dots",
    smileWide = true,
}: {
    type?: "dots" | "closed" | "excited" | "happy-arcs";
    smileWide?: boolean;
}) {
    return (
        <g>
            {type === "dots" && (
                <>
                    <path
                        d="M -8 -25 C -7 -25, -7 -22, -8 -22 C -9 -22, -9 -25, -8 -25 Z"
                        fill={INK}
                        stroke={INK}
                        strokeWidth="1.2"
                    />
                    <path
                        d="M 8 -25 C 9 -25, 9 -22, 8 -22 C 7 -22, 7 -25, 8 -25 Z"
                        fill={INK}
                        stroke={INK}
                        strokeWidth="1.2"
                    />
                </>
            )}
            {type === "closed" && (
                <>
                    <path
                        d="M -12 -23 Q -8 -20 -4 -23"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 4 -23 Q 8 -20 12 -23"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </>
            )}
            {type === "happy-arcs" && (
                <>
                    <path
                        d="M -12 -23 Q -8 -27 -4 -23"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 4 -23 Q 8 -27 12 -23"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </>
            )}
            {type === "excited" && (
                <>
                    <path
                        d="M -11 -27 L -6 -24 L -11 -21"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M 11 -27 L 6 -24 L 11 -21"
                        fill="none"
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </>
            )}
            {/* Hand-drawn smile */}
            <path
                d={
                    smileWide
                        ? "M -13 -15 C -7 -6, 7 -6, 13 -15"
                        : "M -9 -14 C -4 -9, 4 -9, 9 -14"
                }
                fill="none"
                stroke={INK}
                strokeWidth="2"
                strokeLinecap="round"
            />
        </g>
    );
}

/**
 * Double-line hollow cartoon arm starting strictly at (0, 0) shoulder pivot.
 */
function ArmTube({
    dx,
    dy,
    bend = 0,
}: {
    dx: number;
    dy: number;
    bend?: number;
}) {
    const mx = dx * 0.5 + bend;
    const my = dy * 0.5;
    return (
        <g>
            {/* Thick ink outline */}
            <path
                d={`M 0 0 Q ${mx} ${my} ${dx} ${dy}`}
                fill="none"
                stroke={INK}
                strokeWidth="5.2"
                strokeLinecap="round"
            />
            {/* Hollow inner paper stroke */}
            <path
                d={`M 0 0 Q ${mx} ${my} ${dx} ${dy}`}
                fill="none"
                stroke={PAPER}
                strokeWidth="2.1"
                strokeLinecap="round"
            />
            {/* Rounded mitten hand */}
            <path
                d={`M ${dx - 3.2} ${dy - 2.5} C ${dx - 4} ${dy + 3}, ${dx + 4} ${dy + 3.5}, ${dx + 3.2} ${dy - 2} C ${dx + 2} ${dy - 4.2}, ${dx - 2} ${dy - 4.2}, ${dx - 3.2} ${dy - 2.5} Z`}
                fill={PAPER}
                stroke={INK}
                strokeWidth="1.8"
            />
        </g>
    );
}

/**
 * Double-line hollow cartoon leg with organic rounded shoe starting strictly at (0, 0) hip pivot.
 */
function LegTube({
    dx,
    dy,
    shoeDir = 1,
    bend = 0,
}: {
    dx: number;
    dy: number;
    shoeDir?: 1 | -1;
    bend?: number;
}) {
    const mx = dx * 0.5 + bend;
    const my = dy * 0.5;
    return (
        <g>
            <path
                d={`M 0 0 Q ${mx} ${my} ${dx} ${dy}`}
                fill="none"
                stroke={INK}
                strokeWidth="5.6"
                strokeLinecap="round"
            />
            <path
                d={`M 0 0 Q ${mx} ${my} ${dx} ${dy}`}
                fill="none"
                stroke={PAPER}
                strokeWidth="2.3"
                strokeLinecap="round"
            />
            {/* Little hand-drawn shoe */}
            <path
                d={`M ${dx - 2 * shoeDir} ${dy - 2} C ${dx + 9 * shoeDir} ${dy - 3}, ${dx + 10 * shoeDir} ${dy + 4.5}, ${dx - 1 * shoeDir} ${dy + 4} C ${dx - 4.5 * shoeDir} ${dy + 3.5}, ${dx - 4.5 * shoeDir} ${dy - 1}, ${dx - 2 * shoeDir} ${dy - 2} Z`}
                fill={PAPER}
                stroke={INK}
                strokeWidth="1.9"
                strokeLinejoin="round"
            />
        </g>
    );
}

export interface DoodleChildItem {
    id: string;
    label: string;
    render: () => React.ReactNode;
}

/**
 * All 16 distinct hand-drawn children assets matching the reference sheet,
 * with organic Bezier heads and mathematically locked skeletal joints.
 */
export const DOODLE_CHILDREN_ASSETS: DoodleChildItem[] = [
    // 1. Handstand Boy in Cap
    {
        id: "handstand-boy",
        label: "Trồng cây chuối",
        render: () => (
            <svg viewBox="-56 -72 112 136" className="w-full h-full overflow-visible">
                {/* Upside-down body anchored on hands */}
                <g transform="translate(0, 48) scale(1, -1)">
                    <Joint x={-12} y={40} rotate={[-6, 6, -6]} duration={2.2}>
                        <LegTube dx={-12} dy={28} shoeDir={-1} />
                    </Joint>
                    <Joint x={12} y={40} rotate={[6, -6, 6]} duration={2.2}>
                        <LegTube dx={12} dy={28} shoeDir={1} />
                    </Joint>
                    <Joint x={-14} y={14} rotate={[-3, 3, -3]} duration={2.2}>
                        <ArmTube dx={-8} dy={-24} />
                    </Joint>
                    <Joint x={14} y={14} rotate={[3, -3, 3]} duration={2.2}>
                        <ArmTube dx={8} dy={-24} />
                    </Joint>
                    {/* Yellow shorts/romper */}
                    <path
                        d="M -16 14 C -14 34, -18 44, -18 46 L -4 46 L 0 36 L 4 46 L 18 46 C 18 44, 14 34, 16 14 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <Joint x={0} y={16} rotate={[-4, 4, -4]} duration={2.6}>
                        <g transform="scale(1, -1) translate(0, 44)">
                            <OrganicHead variant={0} />
                            {/* Cap on head */}
                            <path
                                d="M -22 -36 C -16 -52, 16 -52, 22 -36 Z"
                                fill={YELLOW}
                                stroke={INK}
                                strokeWidth="2.1"
                            />
                            <path d="M -25 -35 C -14 -40, 14 -40, 25 -35" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
                            <DoodleFace type="dots" />
                        </g>
                    </Joint>
                </g>
            </svg>
        ),
    },

    // 2. Dancer Boy in Yellow Beanie
    {
        id: "beanie-dancer",
        label: "Bé đội mũ len",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={0} y={56} rotate={[-3, 3, -3]} duration={2.6}>
                    <g transform="translate(0, -56)">
                        {/* Standing leg */}
                        <Joint x={-4} y={32} rotate={[2, -2, 2]} duration={2.6}>
                            <LegTube dx={-4} dy={26} shoeDir={-1} />
                        </Joint>
                        {/* Kicked back leg */}
                        <Joint x={-12} y={24} rotate={[-8, 6, -8]} duration={2.2}>
                            <LegTube dx={-24} dy={-14} shoeDir={-1} bend={-8} />
                        </Joint>
                        {/* Arms */}
                        <Joint x={-12} y={10} rotate={[-6, 8, -6]} duration={2.2}>
                            <ArmTube dx={-18} dy={-8} />
                        </Joint>
                        <Joint x={12} y={12} rotate={[6, -8, 6]} duration={2.2}>
                            <ArmTube dx={16} dy={18} />
                        </Joint>
                        {/* Yellow tunic */}
                        <path
                            d="M -14 4 C -18 18, -14 34, -2 36 C 10 38, 16 24, 14 6 Z"
                            fill={YELLOW}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        <Joint x={4} y={4} rotate={[-5, 5, -5]} duration={2.6}>
                            <OrganicHead variant={1} />
                            {/* Beanie with pom-pom */}
                            <path
                                d="M -22 -34 C -18 -54, 18 -54, 22 -34 C 10 -39, -10 -39, -22 -34 Z"
                                fill={YELLOW}
                                stroke={INK}
                                strokeWidth="2.1"
                            />
                            <path d="M -4 -51 C -4 -57, 4 -57, 4 -51 Z" fill={YELLOW} stroke={INK} strokeWidth="2" />
                            {/* Straight bangs */}
                            <path d="M -13 -37 L -14 -29 M -5 -38 L -5 -29 M 3 -38 L 4 -29 M 11 -37 L 13 -29" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                            <DoodleFace type="dots" />
                        </Joint>
                    </g>
                </Joint>
            </svg>
        ),
    },

    // 3. Calm Girl with Low Pigtails Walking
    {
        id: "pigtail-walker",
        label: "Bé gái buộc 2 bím",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={-6} y={36} rotate={[-14, 14, -14]} duration={1.8}>
                    <LegTube dx={-6} dy={26} shoeDir={-1} />
                </Joint>
                <Joint x={6} y={36} rotate={[14, -14, 14]} duration={1.8}>
                    <LegTube dx={12} dy={22} shoeDir={1} bend={4} />
                </Joint>
                <Joint x={-12} y={10} rotate={[-12, 10, -12]} duration={1.8}>
                    <ArmTube dx={-20} dy={10} />
                </Joint>
                <Joint x={12} y={10} rotate={[12, -10, 12]} duration={1.8}>
                    <ArmTube dx={22} dy={4} />
                </Joint>
                {/* Yellow dress with waist hem */}
                <path
                    d="M -11 2 L 11 2 L 17 36 C 6 39, -6 39, -17 36 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <path d="M -14 27 Q 0 30 14 27" fill="none" stroke={INK} strokeWidth="1.6" />
                <Joint x={0} y={2} rotate={[-4, 4, -4]} duration={2.2}>
                    {/* Low swinging pigtails */}
                    <path d="M -23 -18 C -34 -16, -38 -6, -30 -2 C -24 -4, -22 -12, -23 -18 Z" fill={PAPER} stroke={INK} strokeWidth="2" />
                    <path d="M 23 -18 C 34 -16, 38 -6, 30 -2 C 24 -4, 22 -12, 23 -18 Z" fill={PAPER} stroke={INK} strokeWidth="2" />
                    <OrganicHead variant={2} ears={false} />
                    <path d="M -24 -27 C -10 -34, 8 -38, 22 -27" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
                    <DoodleFace type="closed" />
                </Joint>
            </svg>
        ),
    },

    // 4. Girl Doing Full Split
    {
        id: "split-girl",
        label: "Bé xoạc chân",
        render: () => (
            <svg viewBox="-62 -60 124 120" className="w-full h-full overflow-visible">
                {/* Split legs */}
                <Joint x={-14} y={36} rotate={[-3, 3, -3]} duration={2.4}>
                    <LegTube dx={-34} dy={0} shoeDir={-1} />
                </Joint>
                <Joint x={14} y={36} rotate={[3, -3, 3]} duration={2.4}>
                    <LegTube dx={34} dy={0} shoeDir={1} />
                </Joint>
                {/* Waving arms */}
                <Joint x={-11} y={12} rotate={[-16, 10, -16]} duration={1.9}>
                    <ArmTube dx={-20} dy={-8} />
                </Joint>
                <Joint x={11} y={12} rotate={[10, -16, 10]} duration={1.9}>
                    <ArmTube dx={20} dy={10} />
                </Joint>
                {/* Flared yellow skirt */}
                <path
                    d="M -11 4 L 11 4 L 18 28 C 24 34, 22 40, 12 39 C 4 38, -4 38, -12 39 C -22 40, -24 34, -18 28 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <Joint x={0} y={4} rotate={[-5, 5, -5]} duration={2.3}>
                    {/* Twin spiky top pigtails */}
                    <path d="M -14 -40 L -24 -48 M -12 -42 L -18 -51 M -16 -38 L -27 -41" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                    <path d="M 14 -40 L 24 -48 M 12 -42 L 18 -51 M 16 -38 L 27 -41" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                    <OrganicHead variant={0} />
                    <path d="M -10 -43 L -15 -31 M -4 -44 L -6 -30 M 4 -44 L 6 -30 M 10 -43 L 15 -31" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                    <DoodleFace type="dots" />
                </Joint>
            </svg>
        ),
    },

    // 5. Ballerina with Crown
    {
        id: "ballerina-crown",
        label: "Bé múa ba-lê",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={0} y={62} rotate={[-3.5, 3.5, -3.5]} duration={2.6}>
                    <g transform="translate(0, -62)">
                        {/* Pointe standing leg */}
                        <Joint x={0} y={32} rotate={[0, 0, 0]}>
                            <LegTube dx={0} dy={30} shoeDir={1} />
                        </Joint>
                        {/* Arabesque lifted leg */}
                        <Joint x={10} y={24} rotate={[-8, 6, -8]} duration={2.4}>
                            <LegTube dx={26} dy={-12} shoeDir={1} bend={6} />
                        </Joint>
                        {/* Graceful ballet arms */}
                        <Joint x={-10} y={10} rotate={[-10, 8, -10]} duration={2.4}>
                            <ArmTube dx={-22} dy={12} bend={-4} />
                        </Joint>
                        <Joint x={10} y={10} rotate={[10, -8, 10]} duration={2.4}>
                            <ArmTube dx={20} dy={-14} bend={4} />
                        </Joint>
                        {/* Yellow ballet dress */}
                        <path
                            d="M -10 4 L 10 4 L 15 30 C 4 36, -6 36, -12 32 Z"
                            fill={YELLOW}
                            stroke={INK}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        <Joint x={0} y={4} rotate={[-4, 4, -4]} duration={2.6}>
                            {/* Little yellow crown bun */}
                            <path
                                d="M -8 -43 L -10 -52 L -3 -48 L 0 -54 L 3 -48 L 10 -52 L 8 -43 Z"
                                fill={YELLOW}
                                stroke={INK}
                                strokeWidth="1.8"
                                strokeLinejoin="round"
                            />
                            <OrganicHead variant={1} />
                            <path d="M -22 -28 C -10 -33, -2 -38, 0 -43 C 2 -38, 10 -33, 22 -28" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                            <DoodleFace type="dots" />
                        </Joint>
                    </g>
                </Joint>
            </svg>
        ),
    },

    // 6. Backwards Cap Jumping Boy
    {
        id: "cap-jumper",
        label: "Bé đội mũ lưỡi trai",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <motion.g
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Joint x={-8} y={32} rotate={[-14, 12, -14]} duration={1.5}>
                        <LegTube dx={-4} dy={24} shoeDir={-1} bend={-5} />
                    </Joint>
                    <Joint x={8} y={32} rotate={[12, -14, 12]} duration={1.5}>
                        <LegTube dx={8} dy={24} shoeDir={1} bend={5} />
                    </Joint>
                    <Joint x={-12} y={8} rotate={[-14, 10, -14]} duration={1.5}>
                        <ArmTube dx={-20} dy={-10} />
                    </Joint>
                    <Joint x={12} y={8} rotate={[10, -14, 10]} duration={1.5}>
                        <ArmTube dx={18} dy={14} />
                    </Joint>
                    {/* Yellow shirt & shorts */}
                    <path
                        d="M -12 2 L 12 2 L 16 34 L 4 34 L 0 26 L -4 34 L -16 34 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <path d="M -13 20 L 13 20" stroke={INK} strokeWidth="1.8" />
                    <Joint x={0} y={2} rotate={[-5, 5, -5]} duration={1.8}>
                        {/* Spiky hair peeking out back of cap */}
                        <path d="M 22 -34 L 32 -37 M 23 -30 L 33 -31 M 22 -26 L 31 -24" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                        <OrganicHead variant={2} />
                        {/* Backwards yellow cap */}
                        <path
                            d="M -14 -40 C -10 -56, 18 -56, 22 -36 C 10 -41, -6 -41, -14 -40 Z"
                            fill={YELLOW}
                            stroke={INK}
                            strokeWidth="2.1"
                        />
                        <path
                            d="M -14 -40 C -26 -42, -30 -35, -18 -34 Z"
                            fill={YELLOW}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <path d="M -10 -39 L -11 -30 M -2 -40 L -2 -30 M 6 -40 L 6 -30 M 14 -38 L 15 -30" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                        <DoodleFace type="dots" />
                    </Joint>
                </motion.g>
            </svg>
        ),
    },

    // 7. Cheering Girl in Yellow Button Romper
    {
        id: "romper-cheer",
        label: "Bé reo vui vẻ",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={-9} y={36} rotate={[-4, 4, -4]} duration={2}>
                    <LegTube dx={0} dy={24} shoeDir={-1} />
                </Joint>
                <Joint x={9} y={36} rotate={[4, -4, 4]} duration={2}>
                    <LegTube dx={0} dy={24} shoeDir={1} />
                </Joint>
                <Joint x={-13} y={8} rotate={[-14, 8, -14]} duration={1.4}>
                    <ArmTube dx={-18} dy={-20} />
                </Joint>
                <Joint x={13} y={8} rotate={[14, -8, 14]} duration={1.4}>
                    <ArmTube dx={18} dy={-20} />
                </Joint>
                {/* Buttoned romper */}
                <path
                    d="M -14 2 L 14 2 L 19 38 L 4 38 L 0 32 L -4 38 L -19 38 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <circle cx="0" cy="12" r="2" fill={PAPER} stroke={INK} strokeWidth="1.4" />
                <circle cx="0" cy="20" r="2" fill={PAPER} stroke={INK} strokeWidth="1.4" />
                <Joint x={0} y={2} rotate={[-4, 4, -4]} duration={2}>
                    <path d="M -18 -38 L -28 -44 M -16 -40 L -24 -49 M 18 -38 L 28 -44 M 16 -40 L 24 -49" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                    <OrganicHead variant={0} />
                    <path d="M -10 -43 L -11 -33 M -2 -44 L -2 -33 M 6 -44 L 6 -33 M 13 -42 L 14 -33" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
                    <DoodleFace type="dots" />
                </Joint>
            </svg>
        ),
    },

    // 8. Excited Spiky Boy (> <)
    {
        id: "spiky-excited",
        label: "Bé trai tóc chỏm",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={-8} y={34} rotate={[-6, 6, -6]} duration={1.8}>
                    <LegTube dx={-4} dy={24} shoeDir={-1} />
                </Joint>
                <Joint x={8} y={34} rotate={[6, -6, 6]} duration={1.8}>
                    <LegTube dx={4} dy={24} shoeDir={1} />
                </Joint>
                <Joint x={-12} y={8} rotate={[-14, 10, -14]} duration={1.6}>
                    <ArmTube dx={-22} dy={-12} />
                </Joint>
                <Joint x={12} y={8} rotate={[10, -14, 10]} duration={1.6}>
                    <ArmTube dx={22} dy={2} />
                </Joint>
                <path
                    d="M -13 2 L 13 2 L 15 36 L 3 36 L 0 28 L -3 36 L -15 36 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <path d="M -14 21 L 14 21" stroke={INK} strokeWidth="1.8" />
                <Joint x={0} y={2} rotate={[-5, 5, -5]} duration={2}>
                    <OrganicHead variant={1} />
                    {/* Wild spiky hair crown */}
                    <path
                        d="M -24 -28 L -28 -38 L -18 -36 L -20 -47 L -9 -41 L -3 -51 L 4 -42 L 14 -48 L 15 -38 L 26 -40 L 23 -28"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2"
                        strokeLinejoin="round"
                    />
                    <DoodleFace type="excited" />
                </Joint>
            </svg>
        ),
    },

    // 9. Upside-down Handstand Girl with Curly Hair
    {
        id: "handstand-girl",
        label: "Bé gái trồng cây chuối",
        render: () => (
            <svg viewBox="-56 -72 112 136" className="w-full h-full overflow-visible">
                <g transform="translate(0, 46) scale(1, -1)">
                    <Joint x={-10} y={38} rotate={[-8, 8, -8]} duration={2.1}>
                        <LegTube dx={-14} dy={28} shoeDir={-1} />
                    </Joint>
                    <Joint x={10} y={38} rotate={[8, -8, 8]} duration={2.1}>
                        <LegTube dx={14} dy={28} shoeDir={1} />
                    </Joint>
                    <Joint x={-14} y={14} rotate={[-3, 3, -3]} duration={2.1}>
                        <ArmTube dx={-10} dy={-22} />
                    </Joint>
                    <Joint x={14} y={14} rotate={[3, -3, 3]} duration={2.1}>
                        <ArmTube dx={10} dy={-22} />
                    </Joint>
                    <path
                        d="M -14 14 L 14 14 L 17 42 L 4 42 L 0 34 L -4 42 L -17 42 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <Joint x={0} y={14} rotate={[-4, 4, -4]} duration={2.4}>
                        <g transform="scale(1, -1) translate(0, 44)">
                            {/* Dangling curly pigtails */}
                            <path d="M -22 -40 C -30 -44, -34 -34, -26 -30 M 22 -40 C 30 -44, 34 -34, 26 -30" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                            <OrganicHead variant={0} />
                            <DoodleFace type="dots" />
                        </g>
                    </Joint>
                </g>
            </svg>
        ),
    },

    // 10. Wavy-Hair Girl Dancing
    {
        id: "wavy-dancer",
        label: "Bé tóc xõa nhảy múa",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={-6} y={36} rotate={[-6, 6, -6]} duration={2}>
                    <LegTube dx={-4} dy={26} shoeDir={-1} />
                </Joint>
                <Joint x={8} y={34} rotate={[-14, 14, -14]} duration={1.8}>
                    <LegTube dx={16} dy={14} shoeDir={1} bend={6} />
                </Joint>
                <Joint x={-11} y={10} rotate={[-12, 10, -12]} duration={2}>
                    <ArmTube dx={-22} dy={-2} />
                </Joint>
                <Joint x={11} y={10} rotate={[12, -10, 12]} duration={2}>
                    <ArmTube dx={22} dy={4} />
                </Joint>
                <path
                    d="M -10 2 L 10 2 L 16 38 C 5 41, -5 41, -16 38 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <Joint x={0} y={2} rotate={[-5, 5, -5]} duration={2.2}>
                    {/* Fluffy wavy shoulder hair */}
                    <path
                        d="M -22 -36 C -36 -30, -38 -12, -30 -4 C -24 0, -16 -2, -16 -4 L 16 -4 C 16 -2, 24 0, 30 -4 C 38 -12, 36 -30, 22 -36 C 14 -48, -14 -48, -22 -36 Z"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <OrganicHead variant={2} ears={false} />
                    <path d="M -22 -27 C -10 -31, -2 -37, 0 -42 C 2 -37, 10 -31, 22 -27" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                    <DoodleFace type="closed" />
                </Joint>
            </svg>
        ),
    },

    // 11. Running Ponytail Girl
    {
        id: "running-ponytail",
        label: "Bé chạy tung tăng",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <motion.g
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Joint x={-4} y={32} rotate={[-18, 12, -18]} duration={1.2}>
                        <LegTube dx={-20} dy={14} shoeDir={-1} bend={-6} />
                    </Joint>
                    <Joint x={6} y={34} rotate={[12, -18, 12]} duration={1.2}>
                        <LegTube dx={12} dy={24} shoeDir={1} bend={6} />
                    </Joint>
                    <Joint x={10} y={10} rotate={[-14, 14, -14]} duration={1.2}>
                        <ArmTube dx={24} dy={-4} />
                    </Joint>
                    <Joint x={10} y={18} rotate={[14, -14, 14]} duration={1.2}>
                        <ArmTube dx={22} dy={8} />
                    </Joint>
                    <path
                        d="M -10 2 L 10 2 L 18 32 C 6 38, -4 38, -12 34 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <Joint x={0} y={2} rotate={[-4, 4, -4]} duration={1.4}>
                        {/* Flowing side ponytail */}
                        <path
                            d="M -22 -14 C -36 -12, -40 4, -30 12 C -24 8, -22 0, -22 -14 Z"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <OrganicHead variant={0} />
                        <path d="M -13 -42 L -14 -31 M -5 -44 L -5 -31 M 3 -44 L 4 -31 M 11 -42 L 13 -31" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                        <DoodleFace type="dots" />
                    </Joint>
                </motion.g>
            </svg>
        ),
    },

    // 12. Headband Girl Skipping
    {
        id: "headband-skip",
        label: "Bé đeo băng đô",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <motion.g
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Joint x={-6} y={36} rotate={[-16, 12, -16]} duration={1.4}>
                        <LegTube dx={-18} dy={14} shoeDir={-1} bend={-6} />
                    </Joint>
                    <Joint x={8} y={36} rotate={[12, -16, 12]} duration={1.4}>
                        <LegTube dx={16} dy={18} shoeDir={1} bend={8} />
                    </Joint>
                    <Joint x={-11} y={10} rotate={[-14, 10, -14]} duration={1.4}>
                        <ArmTube dx={-18} dy={12} />
                    </Joint>
                    <Joint x={11} y={10} rotate={[10, -14, 10]} duration={1.4}>
                        <ArmTube dx={18} dy={-14} />
                    </Joint>
                    <path
                        d="M -10 2 L 10 2 L 18 36 C 6 40, -6 40, -18 36 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <Joint x={0} y={2} rotate={[-5, 5, -5]} duration={1.8}>
                        <OrganicHead variant={1} />
                        {/* Yellow headband */}
                        <path
                            d="M -23 -28 C -18 -47, 18 -47, 23 -28 C 12 -36, -12 -36, -23 -28 Z"
                            fill={YELLOW}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <DoodleFace type="dots" />
                    </Joint>
                </motion.g>
            </svg>
        ),
    },

    // 13. Curly-Bob Girl (> <)
    {
        id: "curly-bob-excited",
        label: "Bé tóc xoăn vui",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <Joint x={-6} y={36} rotate={[-5, 5, -5]} duration={1.8}>
                    <LegTube dx={-2} dy={25} shoeDir={-1} />
                </Joint>
                <Joint x={8} y={34} rotate={[-14, 14, -14]} duration={1.8}>
                    <LegTube dx={16} dy={16} shoeDir={1} />
                </Joint>
                <Joint x={-11} y={10} rotate={[-12, 10, -12]} duration={1.6}>
                    <ArmTube dx={-22} dy={6} />
                </Joint>
                <Joint x={11} y={10} rotate={[12, -10, 12]} duration={1.6}>
                    <ArmTube dx={22} dy={6} />
                </Joint>
                <path
                    d="M -10 2 L 10 2 L 18 36 C 6 41, -6 41, -18 36 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <Joint x={0} y={2} rotate={[-5, 5, -5]} duration={2}>
                    {/* Curly bob puffs on sides */}
                    <path
                        d="M -22 -30 C -32 -26, -33 -12, -24 -6 C -18 -4, -14 -6, -14 -6 L 14 -6 C 14 -6, 18 -4, 24 -6 C 33 -12, 32 -26, 22 -30"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2"
                    />
                    <OrganicHead variant={2} ears={false} />
                    <path d="M -22 -28 C -10 -33, -2 -38, 0 -43 C 2 -38, 10 -33, 22 -28" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                    <DoodleFace type="excited" />
                </Joint>
            </svg>
        ),
    },

    // 14. Fluffy-Cloud Hair Girl (> <) Jumping
    {
        id: "cloud-hair-girl",
        label: "Bé tóc xù nhảy",
        render: () => (
            <svg viewBox="-56 -64 112 132" className="w-full h-full overflow-visible">
                <motion.g
                    animate={{ y: [0, -6, 0], rotate: [-4, 2, -4] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Joint x={-4} y={34} rotate={[-14, 12, -14]} duration={1.6}>
                        <LegTube dx={2} dy={24} shoeDir={1} />
                    </Joint>
                    <Joint x={8} y={32} rotate={[12, -14, 12]} duration={1.6}>
                        <LegTube dx={16} dy={20} shoeDir={1} />
                    </Joint>
                    <Joint x={-11} y={10} rotate={[-14, 10, -14]} duration={1.6}>
                        <ArmTube dx={-22} dy={-4} />
                    </Joint>
                    <Joint x={11} y={10} rotate={[10, -14, 10]} duration={1.6}>
                        <ArmTube dx={20} dy={-12} />
                    </Joint>
                    <path
                        d="M -11 2 L 11 2 L 16 34 C 5 38, -5 38, -16 34 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <Joint x={0} y={2} rotate={[-4, 4, -4]} duration={1.8}>
                        {/* Big fluffy cloud hair */}
                        <path
                            d="M -20 -36 C -34 -36, -38 -16, -24 -10 C -22 -4, -14 -4, -14 -6 L 14 -6 C 14 -4, 22 -4, 24 -10 C 38 -16, 34 -36, 20 -36 C 12 -50, -12 -50, -20 -36 Z"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2.1"
                        />
                        <OrganicHead variant={0} ears={false} />
                        <DoodleFace type="excited" />
                    </Joint>
                </motion.g>
            </svg>
        ),
    },

    // 15. Big Star-Jump Boy
    {
        id: "star-jump-boy",
        label: "Bé nhảy chữ X",
        render: () => (
            <svg viewBox="-60 -64 120 132" className="w-full h-full overflow-visible">
                <motion.g
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Joint x={-10} y={32} rotate={[-12, 8, -12]} duration={1.4}>
                        <LegTube dx={-24} dy={14} shoeDir={-1} bend={-6} />
                    </Joint>
                    <Joint x={10} y={32} rotate={[12, -8, 12]} duration={1.4}>
                        <LegTube dx={24} dy={14} shoeDir={1} bend={6} />
                    </Joint>
                    <Joint x={-12} y={8} rotate={[-14, 8, -14]} duration={1.4}>
                        <ArmTube dx={-22} dy={-18} />
                    </Joint>
                    <Joint x={12} y={8} rotate={[14, -8, 14]} duration={1.4}>
                        <ArmTube dx={22} dy={-18} />
                    </Joint>
                    <path
                        d="M -13 2 L 13 2 L 16 34 L 4 34 L 0 26 L -4 34 L -16 34 Z"
                        fill={YELLOW}
                        stroke={INK}
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <path d="M -14 20 L 14 20" stroke={INK} strokeWidth="1.8" />
                    <Joint x={0} y={2} rotate={[-4, 4, -4]} duration={1.6}>
                        <path d="M -16 -40 L -18 -49 M -6 -43 L -2 -52 M 6 -43 L 12 -51 M 16 -40 L 23 -46" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
                        <OrganicHead variant={1} />
                        <DoodleFace type="dots" />
                    </Joint>
                </motion.g>
            </svg>
        ),
    },

    // 16. Ballet Tutu Girl (Crossed Legs & Wide Tutu)
    {
        id: "tutu-ballerina",
        label: "Bé váy xòe ba-lê",
        render: () => (
            <svg viewBox="-58 -64 116 132" className="w-full h-full overflow-visible">
                {/* Crossed ballet legs */}
                <Joint x={-4} y={32} rotate={[-4, 4, -4]} duration={2.2}>
                    <LegTube dx={10} dy={28} shoeDir={1} />
                </Joint>
                <Joint x={4} y={32} rotate={[4, -4, 4]} duration={2.2}>
                    <LegTube dx={-10} dy={28} shoeDir={-1} />
                </Joint>
                <Joint x={-10} y={8} rotate={[-14, 10, -14]} duration={1.9}>
                    <ArmTube dx={-20} dy={-14} />
                </Joint>
                <Joint x={10} y={8} rotate={[14, -10, 14]} duration={1.9}>
                    <ArmTube dx={20} dy={-16} />
                </Joint>
                {/* Bodice + wide fluffy yellow tutu */}
                <path
                    d="M -8 2 L 8 2 L 10 22 C 26 24, 30 34, 18 36 C 10 37, -10 37, -18 36 C -30 34, -26 24, -10 22 Z"
                    fill={YELLOW}
                    stroke={INK}
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                />
                <Joint x={0} y={2} rotate={[-5, 5, -5]} duration={2.2}>
                    {/* Top bun */}
                    <path d="M -5 -44 C -7 -52, 7 -52, 5 -44 Z" fill={PAPER} stroke={INK} strokeWidth="2" />
                    <OrganicHead variant={2} />
                    <path d="M -22 -28 C -10 -33, -2 -38, 0 -43 C 2 -38, 10 -33, 22 -28" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                    <DoodleFace type="closed" />
                </Joint>
            </svg>
        ),
    },
];

export default function DoodleChildrenGallery() {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = DOODLE_CHILDREN_ASSETS.find((c) => c.id === selectedId);

    return (
        <div className="w-full max-w-5xl mx-auto pt-4 select-none">
            <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-slate-200 pb-4">
                    <div className="text-left">
                        <h2 className="font-serif font-bold text-2xl sm:text-3xl text-brand-600 dark:text-brand-300 tracking-tight">
                            Bộ 16 Assets Học Sinh Vẽ Tay.
                        </h2>
                        <p className="font-note text-base text-slate-500 dark:text-slate-400">
                            Đầu vẽ Bezier hữu cơ (không dùng hình tròn/elip) ·
                            Khớp vai/hông/cổ khóa tọa độ chuẩn không bao giờ rời
                            tay ✎
                        </p>
                    </div>
                    {selected && (
                        <button
                            type="button"
                            onClick={() => setSelectedId(null)}
                            className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                        >
                            Đóng xem cận cảnh
                        </button>
                    )}
                </div>

                {/* Optional Close-Up Inspector */}
                {selected && (
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 p-6 rounded-2xl bg-bg-base border border-dashed border-slate-300">
                        <div className="w-44 h-44 sm:w-52 sm:h-52">
                            {selected.render()}
                        </div>
                        <div className="text-left space-y-1.5 max-w-xs">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-600 dark:text-brand-300 bg-brand-50 px-2 py-0.5 rounded">
                                Asset ID: {selected.id}
                            </span>
                            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                                {selected.label}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                Các khớp tay, chân và cổ đều xoay quanh tâm khớp
                                `(0, 0)` gắn cố định vào thân nên chuyển động
                                liên tục mà không bị tách rời nét.
                            </p>
                        </div>
                    </div>
                )}

                {/* Full 16-Asset Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
                    {DOODLE_CHILDREN_ASSETS.map((child) => {
                        const isSelected = child.id === selectedId;
                        return (
                            <button
                                key={child.id}
                                type="button"
                                onClick={() =>
                                    setSelectedId(
                                        isSelected ? null : child.id,
                                    )
                                }
                                className={`group relative flex flex-col items-center justify-between p-3 rounded-2xl border transition-all duration-200 cursor-pointer ${
                                    isSelected
                                        ? "bg-brand-50/60 border-brand-400"
                                        : "bg-bg-base/60 border-slate-100 hover:border-brand-300 hover:bg-white"
                                }`}
                            >
                                {/* Subtle decorative yellow polka dot */}
                                <span
                                    aria-hidden="true"
                                    className="w-2.5 h-2.5 rounded-full absolute top-2.5 right-2.5 opacity-80"
                                    style={{ backgroundColor: YELLOW }}
                                />
                                <div className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                                    {child.render()}
                                </div>
                                <span className="mt-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-300">
                                    {child.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
