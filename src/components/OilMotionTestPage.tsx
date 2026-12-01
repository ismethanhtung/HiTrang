import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeft, Sparkles } from "lucide-react";
import ClassmatesEyesWidget from "./ClassmatesEyesWidget";
import StickmanRoomWidget from "./StickmanRoomWidget";
import StickmanClassQnaWidget from "./StickmanClassQnaWidget";
import DeskDoodlesWidget from "./DeskDoodlesWidget";
import DoodleChildrenGallery from "./DoodleChildrenAssets";
import DoodleCharacterStudio from "./DoodleCharacterStudio";
import ClassroomFilmStage from "./ClassroomFilmStage";

interface OilMotionTestPageProps {
    onNavigate: (path: string) => void;
}

export default function OilMotionTestPage({
    onNavigate,
}: OilMotionTestPageProps) {
    const teacherHeadRef = useRef<SVGGElement>(null);
    const dogHeadRef = useRef<SVGGElement>(null);

    const [isBlinking, setIsBlinking] = useState(false);
    const [teacherHappy, setTeacherHappy] = useState(false);
    const [dogExcited, setDogExcited] = useState(false);
    const [dogNearCursor, setDogNearCursor] = useState(false);
    const [mode, setMode] = useState<"hitrang" | "oil">("hitrang");

    // Stickman Teacher cursor tracking (normalized [-1, 1])
    const tRawX = useMotionValue(0);
    const tRawY = useMotionValue(0);
    const tX = useSpring(tRawX, { stiffness: 220, damping: 22, mass: 0.5 });
    const tY = useSpring(tRawY, { stiffness: 220, damping: 22, mass: 0.5 });

    const teacherPupilX = useTransform(tX, [-1, 1], [-4.2, 4.2]);
    const teacherPupilY = useTransform(tY, [-1, 1], [-3.8, 3.8]);
    const teacherHeadRotate = useTransform(tX, [-1, 1], [-7, 7]);
    const teacherHeadShiftX = useTransform(tX, [-1, 1], [-2.5, 2.5]);
    const teacherHeadShiftY = useTransform(tY, [-1, 1], [-2, 2]);
    const teacherGlassesX = useTransform(tX, [-1, 1], [-2.2, 2.2]);
    const teacherGlassesY = useTransform(tY, [-1, 1], [-1.8, 1.8]);
    const ponytailSwing = useTransform(tX, [-1, 1], [6, -6]);
    const pointerTilt = useTransform(tY, [-1, 1], [-10, 10]);

    // Dog 2.5D head tracking (normalized [-1, 1])
    const dRawX = useMotionValue(0.15);
    const dRawY = useMotionValue(0.1);
    const dX = useSpring(dRawX, { stiffness: 170, damping: 20, mass: 0.65 });
    const dY = useSpring(dRawY, { stiffness: 170, damping: 20, mass: 0.65 });

    const dogHeadRotate = useTransform(dX, [-1, 1], [-14, 14]);
    const dogHeadShiftX = useTransform(dX, [-1, 1], [-5, 5]);
    const dogHeadShiftY = useTransform(dY, [-1, 1], [-4, 4]);
    const dogFaceX = useTransform(dX, [-1, 1], [-9.5, 9.5]);
    const dogFaceY = useTransform(dY, [-1, 1], [-6.5, 6.5]);
    const dogSnoutX = useTransform(dX, [-1, 1], [-12.5, 12.5]);
    const dogSnoutY = useTransform(dY, [-1, 1], [-8, 8]);
    const dogPupilX = useTransform(dX, [-1, 1], [-3.2, 3.2]);
    const dogPupilY = useTransform(dY, [-1, 1], [-2.8, 2.8]);
    const dogEarsX = useTransform(dX, [-1, 1], [3.5, -3.5]);
    const dogEarsY = useTransform(dY, [-1, 1], [2.5, -2.5]);

    useEffect(() => {
        const handlePointerMove = (e: PointerEvent) => {
            const cx = e.clientX;
            const cy = e.clientY;

            if (teacherHeadRef.current) {
                const rect = teacherHeadRef.current.getBoundingClientRect();
                const hx = rect.left + rect.width / 2;
                const hy = rect.top + rect.height / 2;
                const dx = cx - hx;
                const dy = cy - hy;
                const dist = Math.hypot(dx, dy) || 1;
                const strength = Math.min(1, dist / 260);
                tRawX.set((dx / dist) * strength);
                tRawY.set((dy / dist) * strength);
            }

            if (dogHeadRef.current) {
                const rect = dogHeadRef.current.getBoundingClientRect();
                const hx = rect.left + rect.width / 2;
                const hy = rect.top + rect.height / 2;
                const dx = cx - hx;
                const dy = cy - hy;
                const dist = Math.hypot(dx, dy) || 1;
                const strength = Math.min(1, dist / 240);
                dRawX.set((dx / dist) * strength);
                dRawY.set((dy / dist) * strength);
                setDogNearCursor(dist < 150);
            }
        };

        const handlePointerLeave = () => {
            tRawX.set(0);
            tRawY.set(0);
            dRawX.set(0.15);
            dRawY.set(0.1);
            setDogNearCursor(false);
        };

        window.addEventListener("pointermove", handlePointerMove, {
            passive: true,
        });
        document.addEventListener("pointerleave", handlePointerLeave);
        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            document.removeEventListener("pointerleave", handlePointerLeave);
        };
    }, [tRawX, tRawY, dRawX, dRawY]);

    // Natural blinking interval
    useEffect(() => {
        let timeoutId: number;
        const scheduleBlink = () => {
            const delay = 2600 + Math.random() * 2600;
            timeoutId = window.setTimeout(() => {
                setIsBlinking(true);
                window.setTimeout(() => {
                    setIsBlinking(false);
                    scheduleBlink();
                }, 140);
            }, delay);
        };
        scheduleBlink();
        return () => window.clearTimeout(timeoutId);
    }, []);

    const triggerTeacherHappy = () => {
        setTeacherHappy(true);
        window.setTimeout(() => setTeacherHappy(false), 1000);
    };

    const triggerDogPet = () => {
        setDogExcited(true);
        window.setTimeout(() => setDogExcited(false), 1400);
    };

    return (
        <div
            className="min-h-screen w-full bg-bg-base text-slate-900 dark:text-slate-100 font-sans antialiased flex flex-col justify-between select-none overflow-hidden transition-colors duration-200"
            style={{
                backgroundImage:
                    "linear-gradient(to right, var(--border-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--border-primary) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
            }}
        >
            {/* Top Minimal Test Bar */}
            <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-5 flex items-center justify-between gap-4">
                <button
                    type="button"
                    onClick={() => onNavigate("/")}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-brand-300 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Về trang chủ</span>
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setMode((m) => (m === "hitrang" ? "oil" : "hitrang"))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-brand-300 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
                >
                    <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                    <span>
                        Chữ: {mode === "hitrang" ? "HiTrang" : "Oil demo"}
                    </span>
                </button>
            </header>

            {/* Main Interactive Stage */}
            <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 py-8 sm:py-12 flex items-center justify-center">
                <div className="w-full flex flex-col lg:flex-row items-center lg:items-end justify-center gap-4 lg:gap-0">
                    {/* LEFT: Giant Bold Editorial Typography */}
                    <div className="flex flex-col items-start lg:mr-[-18px] z-10">
                        <h1 className="font-sans font-black tracking-[-0.045em] leading-[0.94] text-slate-900 dark:text-slate-100 text-[64px] sm:text-[96px] lg:text-[124px]">
                            {mode === "hitrang" ? (
                                <>
                                    <span className="block">
                                        HiTrang
                                        <sup className="text-[0.22em] font-semibold align-super ml-1 text-slate-400">
                                            ®
                                        </sup>
                                    </span>
                                    <span className="block">makes</span>
                                    <span className="block">math.</span>
                                </>
                            ) : (
                                <>
                                    <span className="block">
                                        Oil
                                        <sup className="text-[0.22em] font-semibold align-super ml-1 text-slate-400">
                                            ®
                                        </sup>
                                    </span>
                                    <span className="block">makes</span>
                                    <span className="block">things.</span>
                                </>
                            )}
                        </h1>

                        <div className="mt-6 sm:mt-8 flex items-center gap-4 text-xs sm:text-sm font-mono tracking-[0.18em] text-slate-500 dark:text-slate-400 uppercase">
                            <span className="font-bold text-slate-800 dark:text-slate-200 tracking-normal">
                                {mode === "hitrang" ? "Cô Trang" : "Oil Motion"}
                            </span>
                            <span>
                                {mode === "hitrang"
                                    ? "TƯ DUY / TỐC ĐỘ / KIẾN THỨC"
                                    : "ENGINEER / DESIGNER / INTERACTIVE"}
                            </span>
                        </div>
                    </div>

                    {/* RIGHT: Cute Female Teacher Stickman + Cute Collie Dog */}
                    <div className="relative w-[310px] sm:w-[350px] lg:w-[370px] shrink-0 lg:mb-6">
                        <svg
                            viewBox="0 0 365 320"
                            className="w-full h-auto overflow-visible"
                            role="img"
                            aria-label="Cô giáo stickman đeo kính buộc tóc đuôi ngựa và chú chó con nhìn theo chuột"
                        >
                            {/* ══════ CHARACTER 1: FEMALE MATH TEACHER STICKMAN ══════ */}
                            <g
                                onClick={triggerTeacherHappy}
                                className="cursor-pointer"
                            >
                                {/* Ground soft shadow */}
                                <ellipse
                                    cx="116"
                                    cy="296"
                                    rx="48"
                                    ry="6"
                                    fill="var(--text-primary)"
                                    opacity="0.08"
                                />

                                {/* Slender Crossed Stick Legs */}
                                <path
                                    d="M107 224 C104 252, 111 274, 128 292"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M123 224 C126 250, 118 272, 105 293"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                />

                                {/* Cute Little Flats Shoes */}
                                <ellipse
                                    cx="101"
                                    cy="294"
                                    rx="12"
                                    ry="4.5"
                                    fill="var(--bg-card)"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2"
                                />
                                <ellipse
                                    cx="133"
                                    cy="291"
                                    rx="11.5"
                                    ry="4.4"
                                    transform="rotate(-14 133 291)"
                                    fill="var(--bg-card)"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2"
                                />

                                {/* Left Arm Leaning Casually on the "s" */}
                                <path
                                    d="M90 140 C68 148, 50 144, 38 124"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M35 117 C33 123, 35 130, 41 131"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />

                                {/* Right Arm Holding Teacher's Pointer Stick (Subtle Cursor Tilt) */}
                                <motion.g
                                    style={{
                                        rotate: pointerTilt,
                                        originX: "134px",
                                        originY: "142px",
                                    }}
                                    animate={
                                        teacherHappy
                                            ? { rotate: [0, -22, 8, -14, 0] }
                                            : undefined
                                    }
                                    transition={{ duration: 0.7 }}
                                >
                                    <path
                                        d="M134 142 C146 158, 154 170, 162 164"
                                        fill="none"
                                        stroke="var(--text-primary)"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                    />
                                    {/* Little hand */}
                                    <circle
                                        cx="164"
                                        cy="163"
                                        r="3.8"
                                        fill="var(--bg-card)"
                                        stroke="var(--text-primary)"
                                        strokeWidth="1.9"
                                    />
                                    {/* Wooden Teacher Pointer Stick */}
                                    <line
                                        x1="166"
                                        y1="162"
                                        x2="196"
                                        y2="136"
                                        stroke="var(--note-coral)"
                                        strokeWidth="2.4"
                                        strokeLinecap="round"
                                    />
                                    {/* Tiny chalk tip glint */}
                                    <circle
                                        cx="197"
                                        cy="135"
                                        r="2.2"
                                        fill="var(--note-coral)"
                                    />
                                </motion.g>

                                {/* Graceful A-Line Teacher Midi Skirt (Soft Pastel Blush Tint) */}
                                <path
                                    d="M95 174 L131 174 L144 226 C126 231, 102 231, 84 226 Z"
                                    fill="#F7D8D8"
                                    fillOpacity="0.72"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.2"
                                    strokeLinejoin="round"
                                />
                                {/* Subtle Sketchy Skirt Pleats */}
                                <path
                                    d="M105 178 L100 227 M114 178 L114 228 M123 178 L128 227"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.2"
                                    strokeOpacity="0.45"
                                    strokeLinecap="round"
                                />

                                {/* Neat Collared Teacher Blouse */}
                                <path
                                    d="M92 128 L132 128 L142 146 L132 149 L131 175 L95 175 L93 149 L84 146 Z"
                                    fill="var(--bg-card)"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.2"
                                    strokeLinejoin="round"
                                />
                                {/* Blouse Collar + Cute Little Bow Tie (like landing.png!) */}
                                <path
                                    d="M101 128 L112 138 L123 128"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M112 138 L106 144 M112 138 L118 144"
                                    fill="none"
                                    stroke="var(--note-coral)"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                />
                                <circle
                                    cx="112"
                                    cy="138"
                                    r="2.2"
                                    fill="var(--note-coral)"
                                />

                                {/* Neck */}
                                <line
                                    x1="112"
                                    y1="114"
                                    x2="112"
                                    y2="128"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2.2"
                                />

                                {/* TRACKING FEMALE TEACHER STICKMAN HEAD (Ponytail + Bangs + Round Glasses) */}
                                <motion.g
                                    ref={teacherHeadRef}
                                    style={{
                                        x: teacherHeadShiftX,
                                        y: teacherHeadShiftY,
                                        rotate: teacherHeadRotate,
                                        originX: "112px",
                                        originY: "84px",
                                    }}
                                >
                                    {/* Cute Flowing Ponytail (Inspired by reference image 2 & 3!) */}
                                    <motion.g
                                        style={{
                                            rotate: ponytailSwing,
                                            originX: "142px",
                                            originY: "66px",
                                        }}
                                    >
                                        {/* Main wavy ponytail loop */}
                                        <path
                                            d="M141 64 C162 56, 174 78, 166 106 C162 118, 152 122, 146 114 C153 106, 155 92, 149 82 C146 77, 143 74, 140 73 Z"
                                            fill="var(--bg-card)"
                                            stroke="var(--text-primary)"
                                            strokeWidth="2.1"
                                            strokeLinejoin="round"
                                        />
                                        {/* Inner hair strand line */}
                                        <path
                                            d="M148 70 C158 74, 162 90, 156 106"
                                            fill="none"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.4"
                                            strokeLinecap="round"
                                        />
                                        {/* Cute little hair scrunchie/tie */}
                                        <ellipse
                                            cx="143"
                                            cy="69"
                                            rx="4.2"
                                            ry="5.5"
                                            transform="rotate(-20 143 69)"
                                            fill="var(--note-coral)"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.6"
                                        />
                                    </motion.g>

                                    {/* Little Left & Right Ears */}
                                    <circle
                                        cx="78"
                                        cy="84"
                                        r="4.2"
                                        fill="var(--bg-card)"
                                        stroke="var(--text-primary)"
                                        strokeWidth="1.9"
                                    />
                                    <circle
                                        cx="145"
                                        cy="84"
                                        r="4.2"
                                        fill="var(--bg-card)"
                                        stroke="var(--text-primary)"
                                        strokeWidth="1.9"
                                    />

                                    {/* Round Stickman Head */}
                                    <circle
                                        cx="112"
                                        cy="82"
                                        r="33"
                                        fill="var(--bg-card)"
                                        stroke="var(--text-primary)"
                                        strokeWidth="2.3"
                                    />

                                    {/* Soft Parted Bangs Framing Forehead (Just like reference image 2!) */}
                                    <path
                                        d="M80 74 C88 64, 102 60, 113 51 C116 62, 132 66, 144 74"
                                        fill="none"
                                        stroke="var(--text-primary)"
                                        strokeWidth="2.1"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M113 51 C106 60, 100 66, 94 69 M113 51 C120 60, 127 65, 133 68"
                                        fill="none"
                                        stroke="var(--text-primary)"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                    />

                                    {/* Round Glasses + Live Cursor-Tracking Eyes + Gentle Blush */}
                                    <motion.g
                                        style={{
                                            x: teacherGlassesX,
                                            y: teacherGlassesY,
                                        }}
                                    >
                                        {/* Soft Cute Cheek Blush */}
                                        <ellipse
                                            cx="89"
                                            cy="94"
                                            rx="4.8"
                                            ry="2.5"
                                            fill="var(--note-coral)"
                                            opacity="0.32"
                                        />
                                        <ellipse
                                            cx="134"
                                            cy="94"
                                            rx="4.8"
                                            ry="2.5"
                                            fill="var(--note-coral)"
                                            opacity="0.32"
                                        />

                                        {/* Round Glasses Frames */}
                                        <circle
                                            cx="99"
                                            cy="83"
                                            r="11"
                                            fill="var(--bg-card)"
                                            fillOpacity="0.55"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.9"
                                        />
                                        <circle
                                            cx="125"
                                            cy="83"
                                            r="11"
                                            fill="var(--bg-card)"
                                            fillOpacity="0.55"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.9"
                                        />
                                        {/* Glasses Bridge & Temples */}
                                        <path
                                            d="M110 83 Q112 80 114 83 M79 80 L88 82 M136 82 L144 80"
                                            fill="none"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />

                                        {/* Tiny Cute Eyelashes on outer corners */}
                                        <path
                                            d="M88 79 L85 77 M136 79 L139 77"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                        />

                                        {/* Eyes (Blink / Happy / Live Cursor Tracking) */}
                                        {teacherHappy ? (
                                            <>
                                                <path
                                                    d="M94 84 Q99 78 104 84"
                                                    fill="none"
                                                    stroke="var(--text-primary)"
                                                    strokeWidth="2.2"
                                                    strokeLinecap="round"
                                                />
                                                <path
                                                    d="M120 84 Q125 78 130 84"
                                                    fill="none"
                                                    stroke="var(--text-primary)"
                                                    strokeWidth="2.2"
                                                    strokeLinecap="round"
                                                />
                                            </>
                                        ) : isBlinking ? (
                                            <>
                                                <line
                                                    x1="94"
                                                    y1="83"
                                                    x2="104"
                                                    y2="83"
                                                    stroke="var(--text-primary)"
                                                    strokeWidth="2.2"
                                                    strokeLinecap="round"
                                                />
                                                <line
                                                    x1="120"
                                                    y1="83"
                                                    x2="130"
                                                    y2="83"
                                                    stroke="var(--text-primary)"
                                                    strokeWidth="2.2"
                                                    strokeLinecap="round"
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <motion.circle
                                                    cx="99"
                                                    cy="83"
                                                    r="2.7"
                                                    fill="var(--text-primary)"
                                                    style={{
                                                        x: teacherPupilX,
                                                        y: teacherPupilY,
                                                    }}
                                                />
                                                <motion.circle
                                                    cx="125"
                                                    cy="83"
                                                    r="2.7"
                                                    fill="var(--text-primary)"
                                                    style={{
                                                        x: teacherPupilX,
                                                        y: teacherPupilY,
                                                    }}
                                                />
                                            </>
                                        )}

                                        {/* Warm Gentle Smile */}
                                        <path
                                            d={
                                                teacherHappy
                                                    ? "M105 99 Q112 106 119 99"
                                                    : "M107 100 Q112 104 117 100"
                                            }
                                            fill="none"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                        />
                                    </motion.g>
                                </motion.g>
                            </g>

                            {/* ══════ CHARACTER 2: CUTE GOLDEN COLLIE DOG ══════ */}
                            <g
                                transform="translate(184, 178)"
                                onClick={triggerDogPet}
                                className="cursor-pointer"
                            >
                                {dogExcited && (
                                    <motion.text
                                        x="58"
                                        y="-8"
                                        initial={{ opacity: 0, y: 10, scale: 0.6 }}
                                        animate={{ opacity: 1, y: -14, scale: 1.15 }}
                                        exit={{ opacity: 0 }}
                                        fill="var(--note-coral)"
                                        fontSize="18"
                                        fontWeight="700"
                                    >
                                        ♥
                                    </motion.text>
                                )}

                                <ellipse
                                    cx="64"
                                    cy="118"
                                    rx="56"
                                    ry="7"
                                    fill="var(--text-primary)"
                                    opacity="0.09"
                                />

                                <motion.path
                                    d="M104 98 C120 90, 134 98, 138 112 C126 116, 114 114, 102 108 Z"
                                    fill="#F4C768"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.9"
                                    strokeLinejoin="round"
                                    animate={{
                                        rotate: dogExcited
                                            ? [-16, 18, -16]
                                            : dogNearCursor
                                              ? [-10, 12, -10]
                                              : [-4, 5, -4],
                                    }}
                                    transition={{
                                        duration: dogExcited
                                            ? 0.22
                                            : dogNearCursor
                                              ? 0.42
                                              : 1.4,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                    style={{ originX: "104px", originY: "104px" }}
                                />
                                <motion.path
                                    d="M123 99 C131 101, 136 106, 138 112 C131 114, 124 113, 119 110 Z"
                                    fill="#FFFFFF"
                                    animate={{
                                        rotate: dogExcited
                                            ? [-16, 18, -16]
                                            : dogNearCursor
                                              ? [-10, 12, -10]
                                              : [-4, 5, -4],
                                    }}
                                    transition={{
                                        duration: dogExcited
                                            ? 0.22
                                            : dogNearCursor
                                              ? 0.42
                                              : 1.4,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                    style={{ originX: "104px", originY: "104px" }}
                                />

                                <path
                                    d="M36 58 C22 72, 20 98, 30 115 L98 115 C112 104, 110 74, 88 60 Z"
                                    fill="#F2C261"
                                    stroke="var(--text-primary)"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M72 82 C88 76, 102 90, 96 113"
                                    fill="none"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M32 54 C24 68, 26 88, 36 102 C44 108, 58 106, 66 96 C74 84, 74 66, 64 52 Z"
                                    fill="#FFFFFF"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.9"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M38 92 L36 114 C36 117, 48 117, 48 113 L50 95"
                                    fill="#FFFFFF"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M54 94 L53 115 C53 118, 66 118, 66 114 L65 95"
                                    fill="#FFFFFF"
                                    stroke="var(--text-primary)"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />

                                <motion.g
                                    ref={dogHeadRef}
                                    style={{
                                        x: dogHeadShiftX,
                                        y: dogHeadShiftY,
                                        rotate: dogHeadRotate,
                                        originX: "54px",
                                        originY: "44px",
                                    }}
                                >
                                    <motion.g
                                        style={{ x: dogEarsX, y: dogEarsY }}
                                    >
                                        <path
                                            d="M34 24 C24 10, 14 12, 18 28 C20 35, 26 37, 32 34 Z"
                                            fill="#E8AF48"
                                            stroke="var(--text-primary)"
                                            strokeWidth="2"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M72 22 C84 8, 95 14, 88 29 C84 36, 78 36, 74 32 Z"
                                            fill="#E8AF48"
                                            stroke="var(--text-primary)"
                                            strokeWidth="2"
                                            strokeLinejoin="round"
                                        />
                                    </motion.g>

                                    <path
                                        d="M28 38 C26 18, 42 12, 54 13 C68 13, 82 20, 80 40 C79 58, 66 68, 52 68 C36 68, 28 56, 28 38 Z"
                                        fill="#F4C768"
                                        stroke="var(--text-primary)"
                                        strokeWidth="2"
                                        strokeLinejoin="round"
                                    />

                                    <motion.g
                                        style={{ x: dogFaceX, y: dogFaceY }}
                                    >
                                        <path
                                            d="M49 18 C52 18, 56 18, 58 22 L60 44 L47 44 Z"
                                            fill="#FFFFFF"
                                        />
                                        <circle
                                            cx="42"
                                            cy="38"
                                            r="4.2"
                                            fill="#FFFFFF"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.5"
                                        />
                                        <motion.circle
                                            cx="42.5"
                                            cy="38"
                                            r="2.4"
                                            fill="#1E293B"
                                            style={{
                                                x: dogPupilX,
                                                y: dogPupilY,
                                            }}
                                        />
                                        <circle
                                            cx="65"
                                            cy="38"
                                            r="4.2"
                                            fill="#FFFFFF"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.5"
                                        />
                                        <motion.circle
                                            cx="65.5"
                                            cy="38"
                                            r="2.4"
                                            fill="#1E293B"
                                            style={{
                                                x: dogPupilX,
                                                y: dogPupilY,
                                            }}
                                        />
                                    </motion.g>

                                    <motion.g
                                        style={{ x: dogSnoutX, y: dogSnoutY }}
                                    >
                                        <ellipse
                                            cx="54"
                                            cy="52"
                                            rx="15"
                                            ry="11"
                                            fill="#FFFFFF"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.6"
                                        />
                                        <ellipse
                                            cx="54"
                                            cy="48"
                                            rx="4.8"
                                            ry="3.6"
                                            fill="#1E293B"
                                        />
                                        <circle
                                            cx="52.6"
                                            cy="46.8"
                                            r="1.1"
                                            fill="#FFFFFF"
                                        />
                                        <path
                                            d="M47 55 Q54 61 61 55"
                                            fill="none"
                                            stroke="var(--text-primary)"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                        />
                                        {(dogExcited || dogNearCursor) && (
                                            <path
                                                d="M51 58 C51 64, 57 64, 57 58 Z"
                                                fill="#F28B82"
                                                stroke="var(--text-primary)"
                                                strokeWidth="1.2"
                                            />
                                        )}
                                    </motion.g>
                                </motion.g>
                            </g>
                        </svg>
                    </div>
                </div>
            </main>

            {/* Bottom Section: 4 Interactive / Living Stickman Widgets */}
            <footer className="w-full max-w-6xl mx-auto px-6 sm:px-10 pb-12 flex flex-col items-center gap-6 text-center">
                <div className="w-full grid grid-cols-1 md:grid-cols-2 items-center justify-items-center gap-8">
                    <ClassmatesEyesWidget />
                    <StickmanRoomWidget />
                    <StickmanClassQnaWidget />
                    <DeskDoodlesWidget />
                </div>

                {/* Composable FK-Rigged Character Studio */}
                <DoodleCharacterStudio />

                {/* Full 16 Organic Hand-Drawn Rigged Children Assets */}
                <DoodleChildrenGallery />

                {/* Bottom: Multi-Angle 3D Classroom Short Film + Collapsible Skill Doc */}
                <ClassroomFilmStage />

                <p className="font-note text-base sm:text-lg text-slate-500 dark:text-slate-400">
                    Bấm vào từng bé trong bộ 16 assets để soi cận cảnh từng khớp
                    chuyển động nhé ✎
                </p>
            </footer>
        </div>
    );
}
