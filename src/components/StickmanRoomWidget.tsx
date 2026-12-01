import React, { useRef, useState } from "react";
import {
    motion,
    AnimatePresence,
    useMotionValue,
    useSpring,
    useTransform,
} from "motion/react";

interface FlyingPaper {
    id: number;
    target: 0 | 1;
    bubble: string;
}

const REACTIONS = ["10 điểm!", "Dễ ợt!", "Aha! ✨", "∑ = ?", "Xong rồi!"];

export default function StickmanRoomWidget() {
    const boxRef = useRef<HTMLDivElement>(null);
    const [papers, setPapers] = useState<FlyingPaper[]>([]);
    const [deskHasPaper, setDeskHasPaper] = useState<[boolean, boolean]>([
        false,
        false,
    ]);
    const [activeBubble, setActiveBubble] = useState<{
        target: 0 | 1;
        text: string;
        id: number;
    } | null>(null);
    const [nextTarget, setNextTarget] = useState<0 | 1>(0);
    const [tossCount, setTossCount] = useState(0);

    // 3D Pop-up Paper Diorama Parallax (No Eye Tracking!)
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const smoothX = useSpring(rawX, { stiffness: 140, damping: 22, mass: 0.6 });
    const smoothY = useSpring(rawY, { stiffness: 140, damping: 22, mass: 0.6 });

    // Depth layers: back wall recedes, students sit mid-plane, teacher stands foreground
    const backWallX = useTransform(smoothX, [-1, 1], [8, -8]);
    const backWallY = useTransform(smoothY, [-1, 1], [5, -5]);

    const sideWindowX = useTransform(smoothX, [-1, 1], [5, -5]);
    const sunbeamX = useTransform(smoothX, [-1, 1], [-22, 22]);

    const studentsX = useTransform(smoothX, [-1, 1], [-4, 4]);
    const studentsY = useTransform(smoothY, [-1, 1], [-2, 2]);

    const teacherX = useTransform(smoothX, [-1, 1], [-10, 10]);
    const teacherY = useTransform(smoothY, [-1, 1], [-4, 4]);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!boxRef.current) return;
        const rect = boxRef.current.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        rawX.set(Math.max(-1, Math.min(1, nx)));
        rawY.set(Math.max(-1, Math.min(1, ny)));
    };

    const handlePointerLeave = () => {
        rawX.set(0);
        rawY.set(0);
    };

    const handleHandOutPaper = () => {
        const target = nextTarget;
        const id = Date.now() + Math.random();
        const bubble =
            REACTIONS[(tossCount + target) % REACTIONS.length] || "10 điểm!";

        setTossCount((c) => c + 1);
        setNextTarget(target === 0 ? 1 : 0);
        setPapers((prev) => [...prev.slice(-3), { id, target, bubble }]);

        // Paper lands on desk after flight
        window.setTimeout(() => {
            setDeskHasPaper((prev) => {
                const next: [boolean, boolean] = [prev[0], prev[1]];
                next[target] = true;
                return next;
            });
            setActiveBubble({ target, text: bubble, id });
            setPapers((prev) => prev.filter((p) => p.id !== id));
        }, 520);

        window.setTimeout(() => {
            setActiveBubble((curr) => (curr && curr.id === id ? null : curr));
        }, 1800);
    };

    const ink = "var(--text-primary)";
    const amber = "#F5A623";

    return (
        <div className="pt-2 select-none">
            <div
                ref={boxRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                onClick={handleHandOutPaper}
                title="Di chuột để xoay góc nhìn 3D · Nhấn để thầy/cô phát đề thi!"
                className="relative w-full max-w-[330px] mx-auto rounded-2xl bg-white border border-slate-200 overflow-hidden cursor-pointer shadow-xs hover:border-brand-300 transition-colors"
            >
                <svg
                    viewBox="0 0 360 265"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Cảnh phòng học stickman hiệu ứng chiều sâu 3D và phát đề thi"
                >
                    {/* ═══ LAYER 0: 1-POINT PERSPECTIVE ROOM & BACK BOARD ═══ */}
                    <motion.g style={{ x: backWallX, y: backWallY }}>
                        {/* Soft Sunlight Beam from Right Window */}
                        <motion.polygon
                            points="355,68 355,148 210,235 120,200"
                            fill="#F5A623"
                            opacity="0.08"
                            style={{ x: sunbeamX }}
                        />

                        {/* Perspective Room Lines (Ceiling, Floor, Corner Verticals) */}
                        <path
                            d="M12 36 L88 60 L282 60 L352 40"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M88 60 L88 182 L282 182 L282 60"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M88 182 L-4 236 M282 182 L364 236"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinecap="round"
                        />

                        {/* Back Wall Double Board / Window Frame */}
                        <rect
                            x="176"
                            y="76"
                            width="88"
                            height="64"
                            fill="var(--bg-base)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <line
                            x1="220"
                            y1="76"
                            x2="220"
                            y2="140"
                            stroke={ink}
                            strokeWidth="1.9"
                        />

                        {/* Live Chalk Formula Appearing on Back Board as Papers are Handed Out */}
                        <AnimatePresence mode="wait">
                            {tossCount > 0 && (
                                <motion.text
                                    key={tossCount % 3}
                                    x="183"
                                    y="102"
                                    fill="var(--brand-600)"
                                    fontSize="10"
                                    fontWeight="700"
                                    fontFamily="var(--font-mono)"
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 0.85, y: 0 }}
                                    exit={{ opacity: 0 }}
                                >
                                    {tossCount % 3 === 1
                                        ? "x²+1=0?"
                                        : tossCount % 3 === 2
                                          ? "∫sin x"
                                          : "Δ ≥ 0"}
                                </motion.text>
                            )}
                        </AnimatePresence>
                    </motion.g>

                    {/* Right Side Perspective Window */}
                    <motion.g style={{ x: sideWindowX }}>
                        <polygon
                            points="304,82 358,70 358,150 304,136"
                            fill="var(--bg-base)"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <line
                            x1="331"
                            y1="76"
                            x2="331"
                            y2="143"
                            stroke={ink}
                            strokeWidth="1.8"
                        />
                        <line
                            x1="304"
                            y1="109"
                            x2="358"
                            y2="110"
                            stroke={ink}
                            strokeWidth="1.8"
                        />
                    </motion.g>

                    {/* ═══ LAYER 1: TWO SEATED STICKMAN STUDENTS AT DESKS ═══ */}
                    <motion.g style={{ x: studentsX, y: studentsY }}>
                        {/* ── STUDENT 1 (Middle — Boy with Spiky Hair) ── */}
                        <g transform="translate(128, 128)">
                            {/* Desk */}
                            <polygon
                                points="0,70 52,70 42,54 8,54"
                                fill="var(--bg-card)"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                            <line
                                x1="0"
                                y1="70"
                                x2="0"
                                y2="108"
                                stroke={ink}
                                strokeWidth="2.1"
                                strokeLinecap="round"
                            />
                            <line
                                x1="52"
                                y1="70"
                                x2="52"
                                y2="108"
                                stroke={ink}
                                strokeWidth="2.1"
                                strokeLinecap="round"
                            />
                            {/* Landed Paper on Desk 1 */}
                            {deskHasPaper[0] && (
                                <motion.polygon
                                    initial={{ scale: 0.4, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    points="16,64 36,64 33,57 18,57"
                                    fill="#FFFFFF"
                                    stroke={ink}
                                    strokeWidth="1.5"
                                />
                            )}

                            {/* Chair */}
                            <path
                                d="M46 82 L76 82 L76 106 M48 82 L48 106 M76 58 L76 82"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {/* Seated Legs */}
                            <path
                                d="M56 76 L38 78 L34 98 L28 98 M62 76 L45 80 L42 100 L36 100"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {/* Amber Shirt */}
                            <path
                                d="M54 50 L68 50 L69 78 L52 78 Z"
                                fill={amber}
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                            {/* Arm resting on desk */}
                            <path
                                d="M55 56 L36 62"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />

                            {/* Head (Bobs happily when paper lands!) */}
                            <motion.g
                                animate={
                                    activeBubble?.target === 0
                                        ? { y: [0, -5, 0], rotate: [0, -6, 0] }
                                        : { y: 0, rotate: 0 }
                                }
                                transition={{ duration: 0.45 }}
                                style={{ originX: "61px", originY: "48px" }}
                            >
                                {/* 3 Spiky Hairs */}
                                <path
                                    d="M60 8 C64 -1, 72 -4, 78 -3 M64 9 C70 2, 78 2, 84 4 M67 11 C74 8, 80 9, 84 12"
                                    fill="none"
                                    stroke={ink}
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                />
                                {/* Ear */}
                                <circle
                                    cx="86"
                                    cy="32"
                                    r="3.5"
                                    fill="var(--bg-card)"
                                    stroke={ink}
                                    strokeWidth="1.8"
                                />
                                {/* Round Head */}
                                <circle
                                    cx="62"
                                    cy="28"
                                    r="22"
                                    fill="var(--bg-card)"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                />
                                {/* Simple Vertical Eyes + Smile */}
                                <line
                                    x1="50"
                                    y1="23"
                                    x2="50"
                                    y2="29"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />
                                <line
                                    x1="58"
                                    y1="24"
                                    x2="58"
                                    y2="30"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M47 37 Q54 43 62 37"
                                    fill="none"
                                    stroke={ink}
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </motion.g>

                            {/* Floating Reaction Bubble */}
                            <AnimatePresence>
                                {activeBubble?.target === 0 && (
                                    <motion.g
                                        initial={{ opacity: 0, y: 8, scale: 0.7 }}
                                        animate={{ opacity: 1, y: -10, scale: 1 }}
                                        exit={{ opacity: 0, y: -18 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <rect
                                            x="24"
                                            y="-24"
                                            width="58"
                                            height="20"
                                            rx="10"
                                            fill="var(--bg-card)"
                                            stroke="var(--note-coral)"
                                            strokeWidth="1.5"
                                        />
                                        <text
                                            x="53"
                                            y="-11"
                                            textAnchor="middle"
                                            fontSize="9.5"
                                            fontWeight="700"
                                            fill="var(--text-primary)"
                                        >
                                            {activeBubble.text}
                                        </text>
                                    </motion.g>
                                )}
                            </AnimatePresence>
                        </g>

                        {/* ── STUDENT 2 (Right — Girl with Ponytail) ── */}
                        <g transform="translate(226, 134)">
                            {/* Desk */}
                            <polygon
                                points="0,68 48,68 38,52 6,52"
                                fill="var(--bg-card)"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                            <line
                                x1="0"
                                y1="68"
                                x2="0"
                                y2="102"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                            <line
                                x1="48"
                                y1="68"
                                x2="48"
                                y2="102"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                            {/* Landed Paper on Desk 2 */}
                            {deskHasPaper[1] && (
                                <motion.polygon
                                    initial={{ scale: 0.4, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    points="14,62 33,62 30,55 16,55"
                                    fill="#FFFFFF"
                                    stroke={ink}
                                    strokeWidth="1.5"
                                />
                            )}

                            {/* Chair */}
                            <path
                                d="M44 79 L72 79 L72 100 M46 79 L46 100 M72 58 L72 79"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {/* Seated Legs */}
                            <path
                                d="M52 74 L35 76 L32 95 L26 95 M58 74 L42 78 L39 97 L33 97"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {/* Amber Shirt */}
                            <path
                                d="M51 50 L64 50 L65 76 L49 76 Z"
                                fill={amber}
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M52 55 L34 61"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />

                            {/* Head + Ponytail */}
                            <motion.g
                                animate={
                                    activeBubble?.target === 1
                                        ? { y: [0, -5, 0], rotate: [0, -6, 0] }
                                        : { y: 0, rotate: 0 }
                                }
                                transition={{ duration: 0.45 }}
                                style={{ originX: "58px", originY: "48px" }}
                            >
                                {/* Flowing Ponytail */}
                                <path
                                    d="M72 14 C88 12, 98 28, 94 48 C92 56, 86 60, 82 54 C85 45, 84 32, 76 24 Z"
                                    fill="var(--bg-card)"
                                    stroke={ink}
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                />
                                {/* Top Hair Tufts */}
                                <path
                                    d="M54 9 C58 2, 65 0, 71 2 M58 10 C63 4, 70 4, 75 7"
                                    fill="none"
                                    stroke={ink}
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                                {/* Round Head */}
                                <circle
                                    cx="56"
                                    cy="29"
                                    r="21"
                                    fill="var(--bg-card)"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                />
                                {/* Eyes + Smile */}
                                <line
                                    x1="45"
                                    y1="24"
                                    x2="45"
                                    y2="30"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />
                                <line
                                    x1="53"
                                    y1="25"
                                    x2="53"
                                    y2="31"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M42 38 Q49 43 56 38"
                                    fill="none"
                                    stroke={ink}
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </motion.g>

                            {/* Floating Reaction Bubble */}
                            <AnimatePresence>
                                {activeBubble?.target === 1 && (
                                    <motion.g
                                        initial={{ opacity: 0, y: 8, scale: 0.7 }}
                                        animate={{ opacity: 1, y: -10, scale: 1 }}
                                        exit={{ opacity: 0, y: -18 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <rect
                                            x="18"
                                            y="-24"
                                            width="58"
                                            height="20"
                                            rx="10"
                                            fill="var(--bg-card)"
                                            stroke="var(--note-coral)"
                                            strokeWidth="1.5"
                                        />
                                        <text
                                            x="47"
                                            y="-11"
                                            textAnchor="middle"
                                            fontSize="9.5"
                                            fontWeight="700"
                                            fill="var(--text-primary)"
                                        >
                                            {activeBubble.text}
                                        </text>
                                    </motion.g>
                                )}
                            </AnimatePresence>
                        </g>
                    </motion.g>

                    {/* ═══ LAYER 2: FOREGROUND STICKMAN TEACHER HOLDING EXAM STACK ═══ */}
                    <motion.g style={{ x: teacherX, y: teacherY }}>
                        <g transform="translate(18, 78)">
                            {/* Legs */}
                            <path
                                d="M27 104 L27 142 L34 142 M44 104 L44 140 L51 140"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {/* Left Hand on Hip */}
                            <path
                                d="M23 68 C10 74, 10 88, 22 96"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2.1"
                                strokeLinecap="round"
                            />

                            {/* Amber Shirt */}
                            <path
                                d="M24 64 L46 64 L52 104 L18 104 Z"
                                fill={amber}
                                stroke={ink}
                                strokeWidth="2.1"
                                strokeLinejoin="round"
                            />

                            {/* Right Arm Holding Stack of Papers (Bobs on Toss!) */}
                            <motion.g
                                animate={
                                    papers.length > 0
                                        ? { rotate: [0, -14, 0] }
                                        : { rotate: 0 }
                                }
                                transition={{ duration: 0.35 }}
                                style={{ originX: "46px", originY: "68px" }}
                            >
                                <path
                                    d="M46 68 C58 76, 68 80, 78 78"
                                    fill="none"
                                    stroke={ink}
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />
                                {/* Stack of 3 Exam Papers */}
                                <polygon
                                    points="66,78 96,68 112,76 82,86"
                                    fill="#FFFFFF"
                                    stroke={ink}
                                    strokeWidth="1.9"
                                    strokeLinejoin="round"
                                />
                                <polygon
                                    points="66,73 96,63 112,71 82,81"
                                    fill="#FFFFFF"
                                    stroke={ink}
                                    strokeWidth="1.9"
                                    strokeLinejoin="round"
                                />
                                <polygon
                                    points="66,68 96,58 112,66 82,76"
                                    fill="#FFFFFF"
                                    stroke={ink}
                                    strokeWidth="1.9"
                                    strokeLinejoin="round"
                                />
                            </motion.g>

                            {/* Head */}
                            <path
                                d="M32 10 C38 3, 46 1, 52 3 M36 12 C42 6, 50 6, 56 9"
                                fill="none"
                                stroke={ink}
                                strokeWidth="1.9"
                                strokeLinecap="round"
                            />
                            <circle
                                cx="6"
                                cy="38"
                                r="4"
                                fill="var(--bg-card)"
                                stroke={ink}
                                strokeWidth="2"
                            />
                            <circle
                                cx="34"
                                cy="36"
                                r="27"
                                fill="var(--bg-card)"
                                stroke={ink}
                                strokeWidth="2.2"
                            />
                            {/* Eyes + Big Warm Smile */}
                            <line
                                x1="38"
                                y1="28"
                                x2="38"
                                y2="35"
                                stroke={ink}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />
                            <line
                                x1="48"
                                y1="28"
                                x2="48"
                                y2="35"
                                stroke={ink}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />
                            <path
                                d="M30 44 Q41 55 52 44"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2.1"
                                strokeLinecap="round"
                            />
                        </g>
                    </motion.g>

                    {/* ═══ FLYING PAPER ANIMATION (Teacher -> Student Desk!) ═══ */}
                    <AnimatePresence>
                        {papers.map((paper) => {
                            const endX = paper.target === 0 ? 150 : 246;
                            const endY = paper.target === 0 ? 186 : 190;
                            return (
                                <motion.g
                                    key={paper.id}
                                    initial={{
                                        x: 105,
                                        y: 140,
                                        rotate: -15,
                                        scale: 1,
                                        opacity: 1,
                                    }}
                                    animate={{
                                        x: [105, (105 + endX) / 2, endX],
                                        y: [140, 86, endY],
                                        rotate: [-15, 18, 0],
                                        scale: [1, 1.08, 0.8],
                                        opacity: [1, 1, 0.9],
                                    }}
                                    exit={{ opacity: 0 }}
                                    transition={{
                                        duration: 0.52,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                >
                                    <polygon
                                        points="-14,0 6,-8 18,0 -2,8"
                                        fill="#FFFFFF"
                                        stroke={ink}
                                        strokeWidth="1.8"
                                        strokeLinejoin="round"
                                    />
                                </motion.g>
                            );
                        })}
                    </AnimatePresence>
                </svg>

                {/* Subtle Bottom Caption Hint */}
                <div className="px-3 py-1.5 border-t border-dashed border-slate-200 bg-bg-base flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <span>Di chuột: xoay chiều sâu 3D</span>
                    <span className="font-bold text-brand-600 dark:text-brand-300">
                        Nhấn để phát đề ✎
                    </span>
                </div>
            </div>
        </div>
    );
}
