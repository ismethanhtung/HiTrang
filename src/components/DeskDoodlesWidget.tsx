import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

type Mood = "happy" | "neutral" | "sad" | "oh";

function BuddyFace({
    cx,
    cy,
    mood,
    blinking,
    eyeSpread = 8,
}: {
    cx: number;
    cy: number;
    mood: Mood;
    blinking: boolean;
    eyeSpread?: number;
}) {
    const ink = "var(--text-primary)";
    return (
        <g>
            {/* Eyes */}
            {blinking ? (
                <>
                    <line
                        x1={cx - eyeSpread - 2}
                        y1={cy}
                        x2={cx - eyeSpread + 2}
                        y2={cy}
                        stroke={ink}
                        strokeWidth="1.9"
                        strokeLinecap="round"
                    />
                    <line
                        x1={cx + eyeSpread - 2}
                        y1={cy}
                        x2={cx + eyeSpread + 2}
                        y2={cy}
                        stroke={ink}
                        strokeWidth="1.9"
                        strokeLinecap="round"
                    />
                </>
            ) : (
                <>
                    <line
                        x1={cx - eyeSpread}
                        y1={cy - 2}
                        x2={cx - eyeSpread}
                        y2={cy + 2}
                        stroke={ink}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                    />
                    <line
                        x1={cx + eyeSpread}
                        y1={cy - 2}
                        x2={cx + eyeSpread}
                        y2={cy + 2}
                        stroke={ink}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                    />
                </>
            )}

            {/* Dynamic Mouth */}
            {mood === "happy" && (
                <path
                    d={`M${cx - 4.5} ${cy + 6} Q${cx} ${cy + 10.5} ${cx + 4.5} ${cy + 6}`}
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                />
            )}
            {mood === "neutral" && (
                <line
                    x1={cx - 4}
                    y1={cy + 7.5}
                    x2={cx + 4}
                    y2={cy + 7.5}
                    stroke={ink}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                />
            )}
            {mood === "sad" && (
                <path
                    d={`M${cx - 4.2} ${cy + 9} Q${cx} ${cy + 5.5} ${cx + 4.2} ${cy + 9}`}
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                />
            )}
            {mood === "oh" && (
                <ellipse
                    cx={cx}
                    cy={cy + 7.5}
                    rx="2.3"
                    ry="3"
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.8"
                />
            )}
        </g>
    );
}

function SimpleDesk() {
    const ink = "var(--text-primary)";
    return (
        <g>
            <rect
                x="14"
                y="62"
                width="68"
                height="34"
                fill="var(--bg-card)"
                stroke={ink}
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <line x1="17" y1="96" x2="17" y2="102" stroke={ink} strokeWidth="2" strokeLinecap="round" />
            <line x1="79" y1="96" x2="79" y2="102" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        </g>
    );
}

export default function DeskDoodlesWidget() {
    const [tick, setTick] = useState(0);
    const [blinkingMask, setBlinkingMask] = useState<number[]>([]);

    // Continuous mood & micro-life cycle every 1.9s
    useEffect(() => {
        const interval = window.setInterval(() => {
            setTick((t) => t + 1);
        }, 1900);
        return () => window.clearInterval(interval);
    }, []);

    // Natural staggered blinking across the 8 desk buddies
    useEffect(() => {
        let timer: number;
        const scheduleBlink = () => {
            timer = window.setTimeout(() => {
                const a = Math.floor(Math.random() * 8);
                const b = Math.floor(Math.random() * 8);
                setBlinkingMask([a, b]);
                window.setTimeout(() => {
                    setBlinkingMask([]);
                    scheduleBlink();
                }, 140);
            }, 900 + Math.random() * 1400);
        };
        scheduleBlink();
        return () => window.clearTimeout(timer);
    }, []);

    const ink = "var(--text-primary)";
    const paper = "var(--bg-card)";

    const moodFor = (idx: number, seq: Mood[]): Mood =>
        seq[(tick + idx) % seq.length];

    return (
        <div className="pt-2 select-none">
            <div className="w-full max-w-[400px] mx-auto rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
                <svg
                    viewBox="0 0 400 232"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="8 bé ngồi bàn học luôn chuyển động tự nhiên: đọc lật sách, gõ máy tính, ghi chép, gọi điện"
                >
                    {/* ═════════ ROW 1 ═════════ */}

                    {/* 1. WRITING / DOODLING AT DESK */}
                    <g transform="translate(4, 12)">
                        {/* Torso */}
                        <path
                            d="M36 44 L58 44 L64 62 L30 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Writing hand scribbling */}
                        <motion.path
                            d="M36 48 L22 57 L32 62"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            animate={{ x: [0, 3, -1, 2, 0] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                        />
                        {/* Head nodding softly */}
                        <motion.g
                            animate={{ rotate: [-3, 3, -3], y: [0, 1.5, 0] }}
                            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "48px", originY: "42px" }}
                        >
                            <ellipse
                                cx="48"
                                cy="26"
                                rx="25"
                                ry="20"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={48}
                                cy={27}
                                mood={moodFor(0, ["happy", "happy", "neutral"])}
                                blinking={blinkingMask.includes(0)}
                            />
                        </motion.g>
                        <SimpleDesk />
                    </g>

                    {/* 2. TYPING ON LAPTOP */}
                    <g transform="translate(102, 12)">
                        <path
                            d="M36 44 L58 44 L62 62 L32 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Typing hands bobbing */}
                        <motion.path
                            d="M32 52 L24 60 L34 61"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                            animate={{ y: [0, -2, 0, -1.5, 0] }}
                            transition={{ duration: 0.45, repeat: Infinity }}
                        />
                        {/* Head scanning screen */}
                        <motion.g
                            animate={{ rotate: [-2.5, 2.5, -2.5] }}
                            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "48px", originY: "42px" }}
                        >
                            <ellipse
                                cx="48"
                                cy="26"
                                rx="25"
                                ry="20"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={48}
                                cy={27}
                                mood={moodFor(1, ["happy", "neutral", "happy", "oh"])}
                                blinking={blinkingMask.includes(1)}
                            />
                        </motion.g>
                        {/* Open Laptop on Desk */}
                        <polygon
                            points="28,44 68,44 65,62 31,62"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <SimpleDesk />
                    </g>

                    {/* 3. CHATTING ON PHONE + GESTURING */}
                    <g transform="translate(200, 12)">
                        <path
                            d="M36 44 L58 44 L63 62 L31 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Expressive waving left arm */}
                        <motion.path
                            d="M34 48 L24 58 L14 48 C10 46, 8 49, 12 51"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            animate={{ rotate: [-8, 10, -8] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "34px", originY: "48px" }}
                        />
                        {/* Head + Phone held to ear */}
                        <motion.g
                            animate={{ rotate: [-4, 5, -4] }}
                            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "48px", originY: "42px" }}
                        >
                            <ellipse
                                cx="48"
                                cy="26"
                                rx="25"
                                ry="20"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={46}
                                cy={27}
                                mood={moodFor(2, ["happy", "oh", "happy", "neutral"])}
                                blinking={blinkingMask.includes(2)}
                            />
                            {/* Smartphone */}
                            <rect
                                x="62"
                                y="24"
                                width="12"
                                height="22"
                                rx="2"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="1.9"
                            />
                            <path
                                d="M58 50 L68 46"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </motion.g>
                        <SimpleDesk />
                    </g>

                    {/* 4. READING & FLIPPING BOOK PAGES! */}
                    <g transform="translate(298, 12)">
                        <path
                            d="M36 44 L58 44 L62 62 L32 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Head tilting left & right reading! */}
                        <motion.g
                            animate={{ rotate: [-6, 6, -6] }}
                            transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "48px", originY: "42px" }}
                        >
                            <ellipse
                                cx="48"
                                cy="26"
                                rx="25"
                                ry="20"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={48}
                                cy={27}
                                mood={moodFor(3, ["happy", "neutral", "sad", "oh"])}
                                blinking={blinkingMask.includes(3)}
                            />
                        </motion.g>
                        {/* Open Book */}
                        <path
                            d="M25 46 Q36 50 48 48 Q60 50 71 46 L68 62 Q58 64 48 62 Q38 64 28 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="1.9"
                            strokeLinejoin="round"
                        />
                        <line x1="48" y1="48" x2="48" y2="62" stroke={ink} strokeWidth="1.6" />
                        {/* Animated Flipping Page! */}
                        <motion.path
                            d="M48 48 Q60 44 68 47 L66 61 Q57 60 48 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="1.5"
                            animate={{
                                scaleX: [1, 0.1, -1, -1, 1],
                                opacity: [0.9, 1, 0.9, 0, 0],
                            }}
                            transition={{
                                duration: 2.4,
                                repeat: Infinity,
                                times: [0, 0.25, 0.5, 0.55, 1],
                                ease: "easeInOut",
                            }}
                            style={{ originX: "48px", originY: "55px" }}
                        />
                        <SimpleDesk />
                    </g>

                    {/* ═════════ ROW 2 ═════════ */}

                    {/* 5. EXCITED IDEA / HAPPY CALL WITH SPARK LINES */}
                    <g transform="translate(4, 120)">
                        <path
                            d="M36 44 L58 44 L62 62 L32 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Hand up near ear */}
                        <path
                            d="M58 48 C68 50, 74 42, 72 28"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        {/* Bouncing Head + Twinkling Sparkle Lines */}
                        <motion.g
                            animate={{ y: [0, -3.5, 0], rotate: [-2, 3, -2] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "48px", originY: "42px" }}
                        >
                            {/* Excitement rays */}
                            <motion.g
                                animate={{ opacity: [0.25, 1, 0.25], scale: [0.92, 1.08, 0.92] }}
                                transition={{ duration: 1.1, repeat: Infinity }}
                                style={{ originX: "48px", originY: "20px" }}
                            >
                                <path
                                    d="M17 16 L12 12 M21 10 L18 5 M74 14 L79 10 M70 9 L73 4"
                                    stroke={ink}
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            </motion.g>
                            <ellipse
                                cx="48"
                                cy="26"
                                rx="25"
                                ry="20"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={48}
                                cy={25}
                                mood={moodFor(4, ["happy", "happy", "oh"])}
                                blinking={blinkingMask.includes(4)}
                            />
                        </motion.g>
                        <SimpleDesk />
                    </g>

                    {/* 6. HOLDING & WAVING CLIPBOARD */}
                    <g transform="translate(102, 120)">
                        <path
                            d="M34 44 L56 44 L60 62 L30 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Left hand on hip */}
                        <path
                            d="M34 48 L22 56 L30 62"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        {/* Right arm waving clipboard */}
                        <motion.g
                            animate={{ rotate: [-5, 7, -5] }}
                            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "56px", originY: "48px" }}
                        >
                            <path
                                d="M56 48 L66 54 L76 44"
                                fill="none"
                                stroke={ink}
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                            {/* Clipboard */}
                            <rect
                                x="74"
                                y="18"
                                width="22"
                                height="30"
                                rx="2"
                                transform="rotate(-10 85 33)"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="1.9"
                            />
                            <rect
                                x="80"
                                y="15"
                                width="10"
                                height="5"
                                rx="1.5"
                                transform="rotate(-10 85 17)"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="1.7"
                            />
                        </motion.g>
                        <motion.g
                            animate={{ rotate: [-3, 4, -3] }}
                            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "46px", originY: "42px" }}
                        >
                            <ellipse
                                cx="46"
                                cy="26"
                                rx="25"
                                ry="20"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={48}
                                cy={27}
                                mood={moodFor(5, ["happy", "neutral", "happy"])}
                                blinking={blinkingMask.includes(5)}
                            />
                        </motion.g>
                        <SimpleDesk />
                    </g>

                    {/* 7. TIRED / THINKING HEAD RESTING ON DESK */}
                    <g transform="translate(200, 120)">
                        {/* Elbows & arms holding head */}
                        <path
                            d="M20 62 L24 44 L30 48 M76 62 L72 44 L66 48"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Breathing resting head */}
                        <motion.g
                            animate={{ y: [0, 2.2, 0] }}
                            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <ellipse
                                cx="48"
                                cy="45"
                                rx="25"
                                ry="19"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={48}
                                cy={49}
                                mood={moodFor(6, ["sad", "neutral", "sad", "happy"])}
                                blinking={blinkingMask.includes(6)}
                            />
                        </motion.g>
                        <SimpleDesk />
                    </g>

                    {/* 8. SURPRISED NEXT TO TALL HOMEWORK STACK */}
                    <g transform="translate(298, 120)">
                        <path
                            d="M42 44 L64 44 L68 62 L38 62 Z"
                            fill={paper}
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Hand scratching side of head */}
                        <motion.path
                            d="M64 48 C75 48, 80 38, 76 24"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                            animate={{ rotate: [0, 5, -3, 0] }}
                            transition={{ duration: 1.8, repeat: Infinity }}
                            style={{ originX: "64px", originY: "48px" }}
                        />
                        {/* Tall Stack of Homework Papers */}
                        <motion.g
                            animate={{ rotate: [-1.2, 1.2, -1.2] }}
                            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "26px", originY: "62px" }}
                        >
                            <rect
                                x="16"
                                y="40"
                                width="22"
                                height="22"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="1.8"
                            />
                            <line x1="16" y1="45" x2="38" y2="45" stroke={ink} strokeWidth="1.3" />
                            <line x1="16" y1="50" x2="38" y2="50" stroke={ink} strokeWidth="1.3" />
                            <line x1="16" y1="55" x2="38" y2="55" stroke={ink} strokeWidth="1.3" />
                        </motion.g>
                        {/* Surprised Head */}
                        <motion.g
                            animate={{ rotate: [-3, 3, -3] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                            style={{ originX: "54px", originY: "42px" }}
                        >
                            <ellipse
                                cx="54"
                                cy="26"
                                rx="24"
                                ry="19.5"
                                fill={paper}
                                stroke={ink}
                                strokeWidth="2.1"
                            />
                            <BuddyFace
                                cx={54}
                                cy={28}
                                mood={moodFor(7, ["oh", "sad", "oh", "happy"])}
                                blinking={blinkingMask.includes(7)}
                            />
                        </motion.g>
                        <SimpleDesk />
                    </g>
                </svg>

                {/* Subtle Caption */}
                <div className="px-3 py-1.5 border-t border-dashed border-slate-200 bg-bg-base flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <span>8 trạng thái tự chuyển động liên tục</span>
                    <span className="font-bold text-brand-600 dark:text-brand-300">
                        Đọc sách · Chớp mắt · Đổi cảm xúc ✎
                    </span>
                </div>
            </div>
        </div>
    );
}
