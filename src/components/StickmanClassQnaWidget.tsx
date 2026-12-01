import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const MATH_QNA = [
    { q: "2x + 4 = 10", a: "x = 3 ạ!" },
    { q: "sin(90°) = ?", a: "Bằng 1!" },
    { q: "√144 = ?", a: "12 ạ! ✨" },
    { q: "log₂(8) = ?", a: "Bằng 3!" },
];

export default function StickmanClassQnaWidget() {
    const [qnaIdx, setQnaIdx] = useState(0);
    const [phase, setPhase] = useState<"idle" | "asking" | "answered">("idle");
    const [hoveredChar, setHoveredChar] = useState<number | null>(null);

    const current = MATH_QNA[qnaIdx % MATH_QNA.length];

    const triggerQna = () => {
        if (phase === "asking") return;
        const nextIdx = (qnaIdx + 1) % MATH_QNA.length;
        setQnaIdx(nextIdx);
        setPhase("asking");

        window.setTimeout(() => {
            setPhase("answered");
        }, 550);

        window.setTimeout(() => {
            setPhase("idle");
        }, 2200);
    };

    const ink = "var(--text-primary)";
    const amber = "#F5A623";

    return (
        <div className="pt-2 select-none">
            <div
                onClick={triggerQna}
                title="Nhấn để cô đặt câu hỏi Toán và cả lớp giơ tay phát biểu!"
                className="relative w-full max-w-[330px] mx-auto rounded-2xl bg-white border border-slate-200 overflow-hidden cursor-pointer shadow-xs hover:border-brand-300 transition-colors"
            >
                <svg
                    viewBox="0 0 430 285"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Lớp học stickman sôi nổi cô giáo đặt câu hỏi và học sinh giơ tay phát biểu"
                >
                    {/* ═══ CORNER ROOM WALLS & TWO BOARDS ═══ */}
                    {/* Ceiling Corner Lines */}
                    <path
                        d="M0 44 L178 62 L430 40"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                    {/* Corner Vertical Line */}
                    <line
                        x1="178"
                        y1="62"
                        x2="178"
                        y2="176"
                        stroke={ink}
                        strokeWidth="1.7"
                    />
                    {/* Floor Corner Lines */}
                    <path
                        d="M0 198 L178 176 L430 212"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                    />

                    {/* Left Wall Board */}
                    <polygon
                        points="0,68 142,78 142,148 0,154"
                        fill="var(--bg-base)"
                        stroke={ink}
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                    />

                    {/* Right Wall Whiteboard */}
                    <polygon
                        points="214,82 418,68 418,152 214,150"
                        fill="var(--bg-base)"
                        stroke={ink}
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                    />

                    {/* Live Math Question Written on Right Board */}
                    <AnimatePresence mode="wait">
                        <motion.text
                            key={current.q}
                            x="232"
                            y="112"
                            fill="var(--brand-600)"
                            fontSize="13.5"
                            fontWeight="700"
                            fontFamily="var(--font-mono)"
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 0.9, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            {current.q}
                        </motion.text>
                    </AnimatePresence>

                    {/* ═══ 1. FAR-LEFT STANDING STICKMAN (Gesturing Warmly) ═══ */}
                    <motion.g
                        transform="translate(14, 98)"
                        onMouseEnter={() => setHoveredChar(0)}
                        onMouseLeave={() => setHoveredChar(null)}
                        animate={
                            hoveredChar === 0
                                ? { y: -4 }
                                : { y: 0 }
                        }
                        transition={{ type: "spring", stiffness: 320, damping: 18 }}
                    >
                        {/* Legs */}
                        <path
                            d="M18 90 L18 118 L10 118 M32 90 L32 117 L40 117"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Left hand on hip */}
                        <path
                            d="M15 62 C5 68, 5 80, 15 86"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                        />
                        {/* Right arm gesturing out */}
                        <motion.path
                            d="M35 66 C44 74, 52 70, 58 62"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            animate={
                                hoveredChar === 0 || phase === "answered"
                                    ? { rotate: [0, -10, 6, 0] }
                                    : { rotate: 0 }
                            }
                            style={{ originX: "35px", originY: "66px" }}
                        />
                        {/* Amber Shirt */}
                        <rect
                            x="15"
                            y="60"
                            width="20"
                            height="31"
                            rx="2"
                            fill={amber}
                            stroke={ink}
                            strokeWidth="1.9"
                        />
                        {/* Hair tufts */}
                        <path
                            d="M16 14 C22 5, 32 4, 38 7 M20 15 C27 9, 36 9, 41 13 M24 18 C30 14, 37 14, 41 17"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.7"
                            strokeLinecap="round"
                        />
                        {/* Ear & Head */}
                        <circle
                            cx="3"
                            cy="38"
                            r="3.2"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.7"
                        />
                        <circle
                            cx="25"
                            cy="36"
                            r="23"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        {/* Eyes & Smile */}
                        <line x1="29" y1="30" x2="29" y2="35" stroke={ink} strokeWidth="2" strokeLinecap="round" />
                        <line x1="37" y1="30" x2="37" y2="35" stroke={ink} strokeWidth="2" strokeLinecap="round" />
                        <path
                            d="M21 44 C26 48, 34 48, 38 44 C35 52, 24 52, 21 44 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                    </motion.g>

                    {/* ═══ 2. EXCITED BOY IN BACK (Both Arms Up \o/) ═══ */}
                    <motion.g
                        transform="translate(216, 118)"
                        onMouseEnter={() => setHoveredChar(3)}
                        onMouseLeave={() => setHoveredChar(null)}
                        animate={
                            phase === "answered" || hoveredChar === 3
                                ? { y: [0, -10, 0, -6, 0] }
                                : { y: 0 }
                        }
                        transition={{ duration: 0.65 }}
                    >
                        {/* Celebratory Confetti Stars on Answer! */}
                        <AnimatePresence>
                            {phase === "answered" && (
                                <motion.g
                                    initial={{ opacity: 0, scale: 0.5, y: 6 }}
                                    animate={{ opacity: 1, scale: 1, y: -6 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <text x="16" y="-8" fill="var(--note-coral)" fontSize="13">✦</text>
                                    <text x="48" y="-12" fill="var(--note-lime)" fontSize="12">★</text>
                                </motion.g>
                            )}
                        </AnimatePresence>

                        {/* Legs behind table */}
                        <path
                            d="M26 74 L24 94 M38 74 L40 94"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                        {/* Both Arms Thrown Up in Joy! */}
                        <path
                            d="M22 54 C10 44, 4 30, 2 18 M42 54 C54 44, 60 30, 62 18"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                        />
                        {/* Little spread fingers */}
                        <path
                            d="M2 18 L-2 13 M2 18 L6 13 M62 18 L58 13 M62 18 L66 13"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                        {/* Amber Shirt */}
                        <rect
                            x="22"
                            y="50"
                            width="20"
                            height="25"
                            rx="2"
                            fill={amber}
                            stroke={ink}
                            strokeWidth="1.9"
                        />
                        {/* Messy Spiky Hair + Head */}
                        <path
                            d="M15 26 L12 18 L20 20 L23 11 L30 17 L37 11 L40 19 L49 16 L46 25"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx="32"
                            cy="34"
                            r="18"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.9"
                        />
                        <line x1="27" y1="29" x2="27" y2="34" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
                        <line x1="36" y1="29" x2="36" y2="34" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
                        <path
                            d="M24 39 C29 42, 35 42, 40 39 C38 47, 26 47, 24 39 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                    </motion.g>

                    {/* ═══ CENTER DISCUSSION TABLE ═══ */}
                    <g transform="translate(52, 0)">
                        <polygon
                            points="166,196 226,184 268,196 208,210"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        <line x1="172" y1="198" x2="172" y2="226" stroke={ink} strokeWidth="1.7" />
                        <line x1="208" y1="210" x2="208" y2="240" stroke={ink} strokeWidth="1.7" />
                        <line x1="262" y1="198" x2="262" y2="226" stroke={ink} strokeWidth="1.7" />
                    </g>

                    {/* ═══ 3. SEATED GIRL 1 (Left Chair, Ponytail) ═══ */}
                    <motion.g
                        transform="translate(82, 152)"
                        onMouseEnter={() => setHoveredChar(1)}
                        onMouseLeave={() => setHoveredChar(null)}
                        animate={hoveredChar === 1 ? { y: -3 } : { y: 0 }}
                    >
                        {/* Chair */}
                        <path
                            d="M12 44 L18 68 L44 68 L44 92 M18 68 L18 92"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Legs */}
                        <path
                            d="M36 66 L50 66 L50 86 L58 86 M40 66 L54 66 L54 84 L62 84"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Ponytail */}
                        <path
                            d="M16 14 C4 12, -2 24, 2 38 C5 42, 10 40, 11 34 C9 26, 12 20, 16 18 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                        />
                        {/* Amber Shirt */}
                        <path
                            d="M26 42 L40 42 L45 68 L28 68 Z"
                            fill={amber}
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        {/* Gesturing Arm */}
                        <path
                            d="M40 48 C48 56, 54 52, 60 48"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                        {/* Head */}
                        <circle
                            cx="34"
                            cy="24"
                            r="19"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.9"
                        />
                        <path
                            d="M18 18 C28 16, 36 12, 42 7"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        <line x1="37" y1="19" x2="37" y2="24" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
                        <line x1="44" y1="19" x2="44" y2="24" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
                        <path
                            d="M34 31 C39 34, 46 34, 49 30 C46 38, 36 38, 34 31 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.7"
                        />
                    </motion.g>

                    {/* ═══ 4. SEATED GIRL 2 (Center-Left Chair, Raising Finger!) ═══ */}
                    <motion.g
                        transform="translate(152, 156)"
                        onMouseEnter={() => setHoveredChar(2)}
                        onMouseLeave={() => setHoveredChar(null)}
                        animate={
                            phase === "asking" || hoveredChar === 2
                                ? { y: -4 }
                                : { y: 0 }
                        }
                    >
                        {/* Chair */}
                        <path
                            d="M10 46 L14 70 L36 70 L36 88 M14 70 L14 88"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Legs */}
                        <path
                            d="M30 66 L42 68 L42 84 L48 84"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                        {/* High Ponytail */}
                        <path
                            d="M18 12 C6 4, -2 16, 2 30 C6 34, 11 30, 12 24 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                        />
                        {/* Amber Shirt */}
                        <path
                            d="M20 44 L34 44 L36 66 L18 66 Z"
                            fill={amber}
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        {/* Notebook on Lap */}
                        <polygon
                            points="12,56 26,56 24,72 10,72"
                            fill="#FFFFFF"
                            stroke={ink}
                            strokeWidth="1.6"
                        />
                        {/* Raised Answering Hand */}
                        <motion.path
                            d="M34 48 C42 46, 46 36, 46 26"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            animate={
                                phase === "asking"
                                    ? { y: [0, -5, 0] }
                                    : { y: 0 }
                            }
                            transition={{ duration: 0.4, repeat: phase === "asking" ? 1 : 0 }}
                        />
                        {/* Head */}
                        <circle
                            cx="28"
                            cy="26"
                            r="18"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.9"
                        />
                        <line x1="24" y1="21" x2="24" y2="26" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
                        <line x1="31" y1="21" x2="31" y2="26" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
                        <path
                            d="M21 33 Q28 38 35 33"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                    </motion.g>

                    {/* ═══ 5. CURLY-HAIRED STUDENT IN FOREGROUND (Answering!) ═══ */}
                    <motion.g
                        transform="translate(274, 154)"
                        onMouseEnter={() => setHoveredChar(4)}
                        onMouseLeave={() => setHoveredChar(null)}
                        animate={
                            phase === "answered" || hoveredChar === 4
                                ? { y: -5 }
                                : { y: 0 }
                        }
                        transition={{ type: "spring", stiffness: 300, damping: 16 }}
                    >
                        {/* Legs */}
                        <path
                            d="M30 82 L30 112 L22 112 M40 82 L40 112 L48 112"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Raised Index Finger Asking/Answering */}
                        <motion.path
                            d="M24 54 C10 50, 4 36, 6 22"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            animate={
                                phase === "answered"
                                    ? { y: [0, -5, 0] }
                                    : { y: 0 }
                            }
                        />
                        {/* Amber Dress/Shirt */}
                        <path
                            d="M27 50 L41 50 L44 82 L25 82 Z"
                            fill={amber}
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinejoin="round"
                        />
                        {/* Fluffy Curly Hair Halo */}
                        <path
                            d="M24 12 C28 4, 38 4, 42 10 C50 8, 58 14, 56 22 C63 26, 62 36, 55 40 C58 46, 52 52, 46 48"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        {/* Head */}
                        <circle
                            cx="34"
                            cy="30"
                            r="19"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.9"
                        />
                        <line x1="25" y1="25" x2="25" y2="30" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
                        <line x1="33" y1="25" x2="33" y2="30" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
                        <path
                            d="M23 37 Q30 43 37 37"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />

                        {/* Answer Speech Bubble! */}
                        <AnimatePresence>
                            {phase === "answered" && (
                                <motion.g
                                    initial={{ opacity: 0, scale: 0.7, y: 8 }}
                                    animate={{ opacity: 1, scale: 1, y: -4 }}
                                    exit={{ opacity: 0, y: -12 }}
                                >
                                    <rect
                                        x="-24"
                                        y="-18"
                                        width="62"
                                        height="20"
                                        rx="10"
                                        fill="var(--bg-card)"
                                        stroke="var(--note-coral)"
                                        strokeWidth="1.6"
                                    />
                                    <text
                                        x="7"
                                        y="-5"
                                        textAnchor="middle"
                                        fontSize="9.5"
                                        fontWeight="700"
                                        fill="var(--text-primary)"
                                    >
                                        {current.a}
                                    </text>
                                </motion.g>
                            )}
                        </AnimatePresence>
                    </motion.g>

                    {/* ═══ 6. LONG-HAIRED FEMALE TEACHER ON RIGHT (Pointing at Board!) ═══ */}
                    <motion.g
                        transform="translate(348, 102)"
                        onMouseEnter={() => setHoveredChar(5)}
                        onMouseLeave={() => setHoveredChar(null)}
                        animate={hoveredChar === 5 ? { y: -3 } : { y: 0 }}
                    >
                        {/* Legs */}
                        <path
                            d="M27 98 L27 128 L20 128 M39 98 L39 128 L46 128"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Flowing Long Hair Behind Back */}
                        <path
                            d="M12 24 C16 4, 48 4, 56 26 C62 46, 60 70, 52 84 C47 76, 48 60, 48 44"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Right Arm Pointing Stick at Board */}
                        <motion.g
                            animate={
                                phase === "asking"
                                    ? { rotate: [0, -14, 4, -10, 0] }
                                    : { rotate: 0 }
                            }
                            transition={{ duration: 0.5 }}
                            style={{ originX: "22px", originY: "64px" }}
                        >
                            <path
                                d="M22 64 C10 72, 2 64, -2 50"
                                fill="none"
                                stroke={ink}
                                strokeWidth="1.9"
                                strokeLinecap="round"
                            />
                            {/* Pointer Stick */}
                            <line
                                x1="-2"
                                y1="50"
                                x2="-10"
                                y2="28"
                                stroke="var(--note-coral)"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />
                        </motion.g>
                        {/* Amber Teacher Dress */}
                        <path
                            d="M23 58 L41 58 L45 98 L21 98 Z"
                            fill={amber}
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinejoin="round"
                        />
                        {/* Round Head */}
                        <circle
                            cx="32"
                            cy="36"
                            r="23"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        {/* Soft Hair Strands Across Top */}
                        <path
                            d="M16 24 C24 14, 38 14, 47 22 M22 18 C30 12, 42 13, 50 20"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        {/* Eyes + Warm Smile */}
                        <line x1="24" y1="30" x2="24" y2="35" stroke={ink} strokeWidth="2" strokeLinecap="round" />
                        <line x1="33" y1="30" x2="33" y2="35" stroke={ink} strokeWidth="2" strokeLinecap="round" />
                        <path
                            d="M22 44 Q32 52 44 41"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinecap="round"
                        />
                    </motion.g>
                </svg>

                {/* Subtle Bottom Caption Hint */}
                <div className="px-3 py-1.5 border-t border-dashed border-slate-200 bg-bg-base flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <span>Di chuột lên từng bạn</span>
                    <span className="font-bold text-brand-600 dark:text-brand-300">
                        Nhấn để hỏi &amp; phát biểu ✎
                    </span>
                </div>
            </div>
        </div>
    );
}
