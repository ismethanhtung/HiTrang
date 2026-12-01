import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

interface LandingPageProps {
    onOpenAuth: (mode?: "login" | "register") => void;
    onNavigate?: (path: string) => void;
}

const cyclingWords = ["Tư duy.", "Tốc độ.", "Kiến thức."];

const NOTE_HIGHLIGHTS = [
    "Kho đề thi Toán phân dạng từ cơ bản đến vận dụng cao.",
    "Chấm điểm tự động, xem lời giải chi tiết ngay sau khi nộp bài.",
    "Theo dõi lịch học, tiến độ cá nhân và bảng xếp hạng minh bạch.",
];

export default function LandingPage({ onOpenAuth }: LandingPageProps) {
    const [wordIdx, setWordIdx] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setWordIdx((prev) => (prev + 1) % cyclingWords.length);
        }, 2800);
        return () => clearInterval(interval);
    }, []);

    const activeWord =
        cyclingWords[wordIdx % cyclingWords.length] || cyclingWords[0];

    return (
        <div className="w-full min-h-screen bg-bg-base text-slate-900 dark:text-slate-100 font-sans antialiased flex flex-col justify-between selection:bg-brand-200/50 overflow-x-hidden transition-colors duration-200">
            {/* ─── 1. MINIMALIST NOTE HEADER (Unchanged structure, refined pill CTA) ─── */}
            <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 py-5 sm:py-6 flex items-center justify-between gap-4">
                {/* Left: Brand Logo + Name */}
                <div className="flex items-center gap-2.5 select-none">
                    <img
                        src="/logos/lotus.gif"
                        alt="HiTrang Logo"
                        className="w-6 h-6 sm:w-7 sm:h-7 object-contain"
                    />
                    <span className="font-calligraphy text-xl sm:text-2xl text-brand-600 dark:text-brand-300 font-semibold tracking-tight leading-none">
                        HiTrang
                    </span>
                </div>

                {/* Right: Clean Login Trigger */}
                <button
                    type="button"
                    onClick={() => onOpenAuth("login")}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-brand-300 text-xs font-bold text-slate-800 dark:text-slate-100 transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                >
                    Đăng nhập
                </button>
            </header>

            {/* ─── 2. MAIN CONTENT ─── */}
            <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 pt-6 sm:pt-10 pb-14 sm:pb-20 space-y-20 sm:space-y-28">
                {/* ═══ HERO SECTION (Sketchbook Note Editorial Split) ═══ */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                    {/* LEFT COLUMN: Hand-drawn tag, giant serif display, margin note, CTAs */}
                    <motion.div
                        className="lg:col-span-6 relative flex flex-col items-start gap-5 sm:gap-6"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.55,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        {/* Top Row: Hand-drawn Pill Tag + Floating Margin Note & Loopy Arrow */}
                        <div className="w-full flex flex-wrap items-start justify-between gap-4">
                            {/* Outlined Pill Tag with Coral Underline */}
                            <div className="relative inline-block">
                                <span className="inline-block px-4 py-1 rounded-full border border-slate-900/80 dark:border-slate-300/70 font-note text-sm sm:text-base tracking-wide text-slate-900 dark:text-slate-100">
                                    2026 / Toán Cô Huyền Trang
                                </span>
                                <svg
                                    viewBox="0 0 180 10"
                                    className="w-full h-2.5 -mt-1 pointer-events-none"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M8 6 C55 2, 125 3, 172 6"
                                        stroke="var(--note-coral)"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>

                            {/* Floating Handwritten Margin Note + Loopy Arrow (visible sm+) */}
                            <div className="hidden sm:flex items-start gap-1.5 pt-1 pr-2">
                                <p className="font-note text-sm sm:text-base leading-snug text-slate-600 dark:text-slate-300 -rotate-2">
                                    một chút tư duy,
                                    <br />
                                    rất nhiều luyện đề.
                                </p>
                                <svg
                                    viewBox="0 0 72 34"
                                    className="w-16 h-8 -mt-3 shrink-0"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M4 22 C16 4, 38 2, 42 14 C44 21, 35 23, 35 16 C35 8, 52 8, 66 20"
                                        stroke="var(--note-coral)"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                    />
                                    <path
                                        d="M59 21 L67 21 L65 13"
                                        stroke="var(--note-coral)"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Giant Stacked Editorial Serif Headline + Sparkle Burst */}
                        <div className="relative pt-1">
                            {/* Tiny 5-ray hand-drawn burst on left margin */}
                            <svg
                                viewBox="0 0 28 32"
                                className="hidden sm:block absolute -left-8 bottom-4 w-6 h-7 text-slate-500 dark:text-slate-400"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M16 4 L19 10 M6 12 L13 14 M4 22 L12 20 M16 28 L19 22 M22 15 L26 15"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />
                            </svg>

                            <h1 className="font-serif font-bold text-6xl sm:text-7xl lg:text-[82px] text-brand-600 dark:text-brand-300 tracking-tight leading-[0.96] select-none">
                                <span className="block">Toán học</span>
                                <span className="block h-[1.12em] relative overflow-visible">
                                    <AnimatePresence mode="wait">
                                        <motion.span
                                            key={wordIdx % cyclingWords.length}
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -16 }}
                                            transition={{
                                                duration: 0.36,
                                                ease: [0.16, 1, 0.3, 1],
                                            }}
                                            className="inline-block italic font-bold"
                                        >
                                            {activeWord}
                                        </motion.span>
                                    </AnimatePresence>
                                </span>
                            </h1>
                        </div>

                        {/* Concise Description */}
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium leading-relaxed max-w-sm">
                            Rèn luyện chuyên sâu môn Toán, đánh giá năng lực với
                            hệ thống đề thi phong phú và chuẩn mực.
                        </p>

                        {/* Action Row: Primary Button + Secondary Link */}
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <button
                                type="button"
                                onClick={() => onOpenAuth("login")}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                            >
                                <span>Vào lớp học ngay</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <button
                                type="button"
                                onClick={() => onOpenAuth("register")}
                                className="group inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-300 transition-colors cursor-pointer"
                            >
                                <span>Tạo tài khoản</span>
                                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </button>
                        </div>
                    </motion.div>

                    {/* RIGHT COLUMN: Circular Portrait + Hand-Drawn Ring + Doodles + Taped Note Card */}
                    <motion.div
                        className="lg:col-span-6 flex justify-center lg:justify-end"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                            duration: 0.65,
                            delay: 0.1,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <div className="relative w-[300px] sm:w-[370px] lg:w-[410px] pt-8 pb-12 sm:pb-10">
                            {/* Handwritten Floating Greeting Above Top-Right */}
                            <span className="font-note text-base sm:text-lg text-slate-700 dark:text-slate-300 absolute top-0 right-10 sm:right-14 rotate-[6deg] select-none">
                                xin chào, là cô Trang đây!
                            </span>

                            {/* Top-Right Hand-Drawn Lotus / Flower Doodle */}
                            <svg
                                viewBox="0 0 40 40"
                                className="w-8 h-8 sm:w-9 sm:h-9 absolute top-4 right-0 sm:right-1 pointer-events-none"
                                fill="none"
                                aria-hidden="true"
                            >
                                <g
                                    stroke="var(--note-coral)"
                                    strokeWidth="1.4"
                                    strokeLinecap="round"
                                >
                                    <ellipse cx="20" cy="11" rx="3.5" ry="6" />
                                    <ellipse cx="20" cy="29" rx="3.5" ry="6" />
                                    <ellipse cx="11" cy="20" rx="6" ry="3.5" />
                                    <ellipse cx="29" cy="20" rx="6" ry="3.5" />
                                    <ellipse
                                        cx="13.5"
                                        cy="13.5"
                                        rx="3.2"
                                        ry="5.5"
                                        transform="rotate(-45 13.5 13.5)"
                                    />
                                    <ellipse
                                        cx="26.5"
                                        cy="26.5"
                                        rx="3.2"
                                        ry="5.5"
                                        transform="rotate(-45 26.5 26.5)"
                                    />
                                    <circle cx="20" cy="20" r="3.2" />
                                </g>
                            </svg>

                            {/* Mid-Left 4-Point Sparkle Doodle */}
                            <svg
                                viewBox="0 0 32 32"
                                className="w-7 h-7 absolute top-1/2 -left-6 sm:-left-10 -translate-y-10 pointer-events-none"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M16 3 Q17 14 29 16 Q17 18 16 29 Q15 18 3 16 Q15 14 16 3 Z"
                                    stroke="var(--note-lime)"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                />
                            </svg>

                            {/* Lower-Left Curved Arrow Pointing to Sticky Note */}
                            <svg
                                viewBox="0 0 38 64"
                                className="hidden sm:block w-8 h-14 absolute bottom-20 -left-10 pointer-events-none"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M28 4 C6 18, 6 44, 24 56"
                                    stroke="var(--note-ring)"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M16 57 L25 57 L24 48"
                                    stroke="var(--note-ring)"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>

                            {/* Bottom-Right Tiny Spiral Doodle */}
                            <svg
                                viewBox="0 0 30 30"
                                className="w-6 h-6 absolute bottom-12 -right-2 sm:right-0 pointer-events-none"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M15 15 C15 12, 19 12, 19 15 C19 19, 12 20, 11 15 C10 9, 21 7, 23 15 C24 21, 16 25, 10 22"
                                    stroke="var(--note-lime)"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                />
                            </svg>

                            {/* Main Circular Portrait with Hand-Drawn Offset Outer Ring */}
                            <div className="relative mx-auto w-64 h-64 sm:w-80 sm:h-80 lg:w-[356px] lg:h-[356px]">
                                {/* Slightly Offset Hand-Drawn Ring SVG */}
                                <svg
                                    viewBox="0 0 380 380"
                                    className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <ellipse
                                        cx="192"
                                        cy="188"
                                        rx="178"
                                        ry="175"
                                        stroke="var(--note-ring)"
                                        strokeWidth="1.5"
                                        transform="rotate(-8 190 190)"
                                    />
                                    <path
                                        d="M42 118 A176 176 0 0 1 132 24"
                                        stroke="var(--note-ring)"
                                        strokeWidth="1.2"
                                        strokeOpacity="0.45"
                                        strokeLinecap="round"
                                    />
                                </svg>

                                {/* Circular Teacher Photo */}
                                <div
                                    onClick={() => onOpenAuth("login")}
                                    title="Nhấn để vào lớp học cùng Cô Huyền Trang"
                                    className="w-full h-full rounded-full p-2.5 bg-brand-100/80 dark:bg-brand-100/40 cursor-pointer group transition-transform duration-300 hover:scale-[1.015]"
                                >
                                    <div className="w-full h-full rounded-full overflow-hidden border-2 border-white dark:border-slate-700">
                                        <img
                                            src="/images/trang-anime.jpg"
                                            alt="Cô Huyền Trang"
                                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Overlapping Tilted Paper Sticky-Note Card with Washi Tape */}
                            <motion.div
                                whileHover={{ rotate: 0, y: -2 }}
                                transition={{ duration: 0.25 }}
                                className="absolute bottom-0 left-0 sm:-left-4 z-10 w-56 sm:w-64 -rotate-2 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-lg shadow-slate-200/60 dark:shadow-none"
                            >
                                {/* Translucent Washi Tape Strip at Top */}
                                <div
                                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-5 rounded-[2px] rotate-1 pointer-events-none"
                                    style={{
                                        backgroundColor:
                                            "var(--note-tape-sage)",
                                    }}
                                />

                                <p className="font-note text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
                                    Cô Huyền Trang
                                </p>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                    Giáo viên Toán · Lớp luyện thi
                                </p>

                                <button
                                    type="button"
                                    onClick={() => onOpenAuth("login")}
                                    className="mt-3.5 inline-flex items-center px-3.5 py-1.5 rounded-full border border-slate-900/75 dark:border-slate-300/60 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-brand-50 transition-colors cursor-pointer"
                                >
                                    Đang mở lớp luyện đề
                                </button>
                            </motion.div>
                        </div>
                    </motion.div>
                </section>

                {/* ═══ SECOND SECTION: "Về lớp học." + TAPED POLAROID CLASSROOM PHOTO ═══ */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-4">
                    {/* LEFT: Editorial About Copy */}
                    <motion.div
                        className="lg:col-span-6 space-y-5"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-block">
                            <h2 className="font-serif font-bold text-3xl sm:text-4xl text-brand-600 dark:text-brand-300 tracking-tight">
                                Về lớp học.
                            </h2>
                            {/* Double Hand-Drawn Coral Underline */}
                            <svg
                                viewBox="0 0 180 14"
                                className="w-40 sm:w-48 h-3.5 mt-0.5"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M2 5 C48 2, 126 3, 176 5"
                                    stroke="var(--note-coral)"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M12 10 C62 8, 118 8, 166 10"
                                    stroke="var(--note-coral)"
                                    strokeWidth="1.5"
                                    strokeOpacity="0.7"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>

                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                            HiTrang được xây dựng như một cuốn sổ tay luyện Toán
                            trực tuyến — nơi mỗi bài giảng, mỗi đề luyện tập đều
                            được chọn lọc kỹ lưỡng để học sinh hiểu sâu bản chất
                            thay vì học thuộc máy móc.
                        </p>

                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                            Từ những dạng bài nền tảng đến các câu hỏi vận dụng
                            cao, mọi bước tiến của bạn đều được ghi nhận rõ ràng
                            để duy trì nhịp học đều đặn mỗi ngày.
                        </p>

                        {/* Compact Notebook Checklist */}
                        <ul className="space-y-2.5 pt-1">
                            {NOTE_HIGHLIGHTS.map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-medium"
                                >
                                    <span className="mt-0.5 w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-100 flex items-center justify-center shrink-0 text-brand-600 dark:text-brand-300">
                                        <Check className="w-3 h-3 stroke-[2.5]" />
                                    </span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* RIGHT: Taped Polaroid Frame with Math Classroom Illustration */}
                    <motion.div
                        className="lg:col-span-6 flex justify-center lg:justify-end"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, delay: 0.08 }}
                    >
                        <div className="relative w-full max-w-lg rotate-[1.5deg] hover:rotate-0 transition-transform duration-300">
                            {/* Translucent Washi Tape Strip at Top */}
                            <div
                                className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 w-24 h-6 rounded-[2px] -rotate-1 pointer-events-none"
                                style={{
                                    backgroundColor:
                                        "var(--note-tape-lavender)",
                                }}
                            />

                            {/* White Polaroid Paper Frame */}
                            <div className="bg-white p-3 sm:p-3.5 pb-10 sm:pb-12 border border-slate-100 shadow-lg shadow-slate-200/60 dark:shadow-none">
                                <div className="overflow-hidden border border-slate-100 aspect-[16/10]">
                                    <img
                                        src="/images/landing.png"
                                        alt="Không gian lớp học Toán HiTrang"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="mt-3 px-1 flex items-center justify-between">
                                    <span className="font-note text-base sm:text-lg text-slate-700 dark:text-slate-300">
                                        Học hôm nay · Vững tương lai ✎
                                    </span>
                                    <span className="font-mono text-[11px] text-slate-400">
                                        HiTrang Class
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>
            </main>

            {/* ─── 3. SUBTLE QUOTE FOOTER ─── */}
            <footer className="w-full max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 pb-12 sm:pb-16 pt-4">
                <div className="pt-8 border-t border-slate-200 flex flex-col items-center text-center gap-2 max-w-3xl mx-auto">
                    <p className="font-serif italic text-xl sm:text-2xl lg:text-3xl text-slate-800 dark:text-slate-200 tracking-tight">
                        &ldquo;Đối thủ của bạn đang cày đề, còn bạn đang làm
                        gì?&rdquo;
                    </p>
                    <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-500 font-medium font-mono">
                        Toán Cô Trang · Tư duy · Tốc độ · Kiến thức
                    </p>
                </div>
            </footer>
        </div>
    );
}
