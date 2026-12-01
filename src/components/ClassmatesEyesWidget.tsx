import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

interface KidEyePairProps {
    cxLeft: number;
    cxRight: number;
    cy: number;
    svgRef: React.RefObject<SVGSVGElement | null>;
    cellCenterX: number;
    cellCenterY: number;
    isBlinking: boolean;
    isHappy: boolean;
    maxOffset?: number;
}

function KidEyes({
    cxLeft,
    cxRight,
    cy,
    svgRef,
    cellCenterX,
    cellCenterY,
    isBlinking,
    isHappy,
    maxOffset = 3.2,
}: KidEyePairProps) {
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const smoothX = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.45 });
    const smoothY = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.45 });

    const ex = useTransform(smoothX, [-1, 1], [-maxOffset, maxOffset]);
    const ey = useTransform(smoothY, [-1, 1], [-maxOffset, maxOffset]);

    useEffect(() => {
        const handlePointerMove = (e: PointerEvent) => {
            const svg = svgRef.current;
            if (!svg) return;
            const rect = svg.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const screenX = rect.left + (cellCenterX / 360) * rect.width;
            const screenY = rect.top + (cellCenterY / 260) * rect.height;

            const dx = e.clientX - screenX;
            const dy = e.clientY - screenY;
            const dist = Math.hypot(dx, dy) || 1;
            const strength = Math.min(1, dist / 140);

            rawX.set((dx / dist) * strength);
            rawY.set((dy / dist) * strength);
        };

        const handlePointerLeave = () => {
            rawX.set(0);
            rawY.set(0);
        };

        window.addEventListener("pointermove", handlePointerMove, {
            passive: true,
        });
        document.addEventListener("pointerleave", handlePointerLeave);
        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            document.removeEventListener("pointerleave", handlePointerLeave);
        };
    }, [svgRef, cellCenterX, cellCenterY, rawX, rawY]);

    if (isHappy) {
        return (
            <g>
                <path
                    d={`M${cxLeft - 3.2} ${cy + 1} Q${cxLeft} ${cy - 3.5} ${cxLeft + 3.2} ${cy + 1}`}
                    fill="none"
                    stroke="var(--text-primary)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                />
                <path
                    d={`M${cxRight - 3.2} ${cy + 1} Q${cxRight} ${cy - 3.5} ${cxRight + 3.2} ${cy + 1}`}
                    fill="none"
                    stroke="var(--text-primary)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                />
            </g>
        );
    }

    if (isBlinking) {
        return (
            <g>
                <line
                    x1={cxLeft - 3}
                    y1={cy}
                    x2={cxLeft + 3}
                    y2={cy}
                    stroke="var(--text-primary)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                />
                <line
                    x1={cxRight - 3}
                    y1={cy}
                    x2={cxRight + 3}
                    y2={cy}
                    stroke="var(--text-primary)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                />
            </g>
        );
    }

    return (
        <g>
            <motion.ellipse
                cx={cxLeft}
                cy={cy}
                rx="2.3"
                ry="3.4"
                fill="var(--text-primary)"
                style={{ x: ex, y: ey }}
            />
            <motion.ellipse
                cx={cxRight}
                cy={cy}
                rx="2.3"
                ry="3.4"
                fill="var(--text-primary)"
                style={{ x: ex, y: ey }}
            />
        </g>
    );
}

export default function ClassmatesEyesWidget() {
    const svgRef = useRef<SVGSVGElement>(null);
    const [blinkingIdx, setBlinkingIdx] = useState<number | null>(null);
    const [happyIdx, setHappyIdx] = useState<number | null>(null);

    useEffect(() => {
        let timer: number;
        const schedule = () => {
            const delay = 1400 + Math.random() * 2000;
            timer = window.setTimeout(() => {
                const kid = Math.floor(Math.random() * 6);
                setBlinkingIdx(kid);
                window.setTimeout(() => {
                    setBlinkingIdx(null);
                    schedule();
                }, 145);
            }, delay);
        };
        schedule();
        return () => window.clearTimeout(timer);
    }, []);

    const handleTapKid = (idx: number) => {
        setHappyIdx(idx);
        window.setTimeout(() => {
            setHappyIdx((curr) => (curr === idx ? null : curr));
        }, 900);
    };

    const ink = "var(--text-primary)";
    const yellow = "#FFD92E";

    return (
        <div className="pt-2 select-none">
            <div className="w-full max-w-[300px] mx-auto">
                <svg
                    ref={svgRef}
                    viewBox="0 0 360 260"
                    className="w-full h-auto overflow-visible"
                    role="img"
                    aria-label="6 bạn học sinh trong khung laptop nhìn theo con trỏ chuột"
                >
                    {/* ═══ LAPTOP OUTER BEZEL (Yellow Rounded Frame) ═══ */}
                    <rect
                        x="26"
                        y="12"
                        width="308"
                        height="210"
                        rx="14"
                        fill={yellow}
                        stroke={ink}
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                    />

                    {/* Inner Screen Background */}
                    <rect
                        x="42"
                        y="28"
                        width="276"
                        height="178"
                        fill="var(--bg-card)"
                        stroke={ink}
                        strokeWidth="2.8"
                    />

                    {/* 3x2 Grid Dividers */}
                    <line
                        x1="134"
                        y1="28"
                        x2="134"
                        y2="206"
                        stroke={ink}
                        strokeWidth="2.4"
                    />
                    <line
                        x1="226"
                        y1="28"
                        x2="226"
                        y2="206"
                        stroke={ink}
                        strokeWidth="2.4"
                    />
                    <line
                        x1="42"
                        y1="117"
                        x2="318"
                        y2="117"
                        stroke={ink}
                        strokeWidth="2.4"
                    />

                    {/* Laptop Bottom Base Bar */}
                    <rect
                        x="8"
                        y="222"
                        width="344"
                        height="22"
                        rx="9"
                        fill={yellow}
                        stroke={ink}
                        strokeWidth="3.5"
                    />

                    {/* ═════════ KID 1 (TOP-LEFT): Girl with Bob Hair ═════════ */}
                    <g
                        onClick={() => handleTapKid(0)}
                        className="cursor-pointer"
                    >
                        <rect
                            x="43"
                            y="29"
                            width="90"
                            height="87"
                            fill="transparent"
                        />
                        <path
                            d="M78 97 L98 97 L107 116 L69 116 Z"
                            fill={yellow}
                            stroke={ink}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M64 78 L58 95 C67 98, 76 99, 88 99 C100 99, 109 98, 118 95 L112 78 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx="62"
                            cy="76"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="114"
                            cy="76"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="88"
                            cy="74"
                            r="24"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.2"
                        />
                        <path
                            d="M65 69 C75 66, 86 60, 91 50 C94 60, 102 66, 111 69"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinecap="round"
                        />
                        <KidEyes
                            cxLeft={78}
                            cxRight={98}
                            cy={76}
                            svgRef={svgRef}
                            cellCenterX={88}
                            cellCenterY={76}
                            isBlinking={blinkingIdx === 0}
                            isHappy={happyIdx === 0}
                        />
                        <path
                            d="M85 86 Q88 90 91 86"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </g>

                    {/* ═════════ KID 2 (TOP-CENTER): Boy with Spiky Hair & Round Glasses ═════════ */}
                    <g
                        onClick={() => handleTapKid(1)}
                        className="cursor-pointer"
                    >
                        <rect
                            x="135"
                            y="29"
                            width="90"
                            height="87"
                            fill="transparent"
                        />
                        <path
                            d="M166 102 C166 96, 194 96, 194 102 L194 116 L166 116 Z"
                            fill={yellow}
                            stroke={ink}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M176 50 C176 44, 179 40, 182 39 M180 50 C183 44, 187 42, 190 42 M184 51 C188 47, 192 46, 194 48"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinecap="round"
                        />
                        <circle
                            cx="154"
                            cy="78"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="206"
                            cy="78"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="180"
                            cy="75"
                            r="24"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.2"
                        />
                        <circle
                            cx="169"
                            cy="74"
                            r="10.5"
                            fill="var(--bg-card)"
                            fillOpacity="0.6"
                            stroke={ink}
                            strokeWidth="2.1"
                        />
                        <circle
                            cx="192"
                            cy="74"
                            r="10.5"
                            fill="var(--bg-card)"
                            fillOpacity="0.6"
                            stroke={ink}
                            strokeWidth="2.1"
                        />
                        <path
                            d="M179.5 74 L181.5 74"
                            stroke={ink}
                            strokeWidth="2.1"
                        />
                        <KidEyes
                            cxLeft={169}
                            cxRight={192}
                            cy={74}
                            svgRef={svgRef}
                            cellCenterX={180}
                            cellCenterY={74}
                            isBlinking={blinkingIdx === 1}
                            isHappy={happyIdx === 1}
                            maxOffset={3}
                        />
                        <path
                            d="M171 87 C176 89, 184 89, 189 87 C187 95, 173 95, 171 87 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                    </g>

                    {/* ═════════ KID 3 (TOP-RIGHT): Girl with High Curly Ponytail & Round Glasses ═════════ */}
                    <g
                        onClick={() => handleTapKid(2)}
                        className="cursor-pointer"
                    >
                        <rect
                            x="227"
                            y="29"
                            width="90"
                            height="87"
                            fill="transparent"
                        />
                        <path
                            d="M270 55 C269 40, 256 32, 246 37 C238 41, 239 52, 245 58 C242 62, 240 65, 244 65 C250 64, 254 57, 253 50 C252 45, 258 44, 263 51"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M249 43 C244 46, 244 53, 248 58"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                        <path
                            d="M256 116 C259 102, 285 102, 288 116 Z"
                            fill={yellow}
                            stroke={ink}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx="246"
                            cy="80"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="298"
                            cy="80"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="272"
                            cy="78"
                            r="23"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.2"
                        />
                        <path
                            d="M250 74 C260 70, 270 63, 273 55 C276 64, 285 70, 294 74"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <circle
                            cx="261"
                            cy="78"
                            r="10"
                            fill="var(--bg-card)"
                            fillOpacity="0.6"
                            stroke={ink}
                            strokeWidth="2.1"
                        />
                        <circle
                            cx="284"
                            cy="78"
                            r="10"
                            fill="var(--bg-card)"
                            fillOpacity="0.6"
                            stroke={ink}
                            strokeWidth="2.1"
                        />
                        <path
                            d="M271 78 L274 78"
                            stroke={ink}
                            strokeWidth="2.1"
                        />
                        <KidEyes
                            cxLeft={261}
                            cxRight={284}
                            cy={78}
                            svgRef={svgRef}
                            cellCenterX={272}
                            cellCenterY={78}
                            isBlinking={blinkingIdx === 2}
                            isHappy={happyIdx === 2}
                            maxOffset={2.8}
                        />
                        <path
                            d="M270 91 Q273 95 276 91"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </g>

                    {/* ═════════ KID 4 (BOTTOM-LEFT): Boy with 3 Hair Tufts ═════════ */}
                    <g
                        onClick={() => handleTapKid(3)}
                        className="cursor-pointer"
                    >
                        <rect
                            x="43"
                            y="118"
                            width="90"
                            height="87"
                            fill="transparent"
                        />
                        <path
                            d="M74 191 C74 185, 102 185, 102 191 L102 205 L74 205 Z"
                            fill={yellow}
                            stroke={ink}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M84 140 C84 134, 87 130, 90 129 M88 140 C91 134, 95 132, 98 132 M92 141 C96 137, 100 136, 102 138"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2.1"
                            strokeLinecap="round"
                        />
                        <circle
                            cx="62"
                            cy="167"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="114"
                            cy="167"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="88"
                            cy="164"
                            r="24"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.2"
                        />
                        <KidEyes
                            cxLeft={78}
                            cxRight={98}
                            cy={163}
                            svgRef={svgRef}
                            cellCenterX={88}
                            cellCenterY={163}
                            isBlinking={blinkingIdx === 3}
                            isHappy={happyIdx === 3}
                        />
                        <path
                            d="M86 171 Q88 173 90 171"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        <path
                            d="M79 177 C84 179, 92 179, 97 177 C95 184, 81 184, 79 177 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                    </g>

                    {/* ═════════ KID 5 (BOTTOM-CENTER): Girl with Twin Wavy Pigtails ═════════ */}
                    <g
                        onClick={() => handleTapKid(4)}
                        className="cursor-pointer"
                    >
                        <rect
                            x="135"
                            y="118"
                            width="90"
                            height="87"
                            fill="transparent"
                        />
                        <path
                            d="M159 150 C148 136, 136 140, 137 154 C138 162, 142 167, 140 171 M155 152 C146 144, 141 149, 144 159 C146 164, 148 168, 146 172"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M201 150 C212 136, 224 140, 223 154 C222 162, 218 167, 220 171 M205 152 C214 144, 219 149, 216 159 C214 164, 212 168, 214 172"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M172 187 L188 187 L196 205 L164 205 Z"
                            fill={yellow}
                            stroke={ink}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx="154"
                            cy="167"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="206"
                            cy="167"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="180"
                            cy="164"
                            r="23.5"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.2"
                        />
                        <path
                            d="M158 161 C168 158, 178 151, 181 141 C184 151, 193 158, 202 161"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <KidEyes
                            cxLeft={170}
                            cxRight={190}
                            cy={165}
                            svgRef={svgRef}
                            cellCenterX={180}
                            cellCenterY={165}
                            isBlinking={blinkingIdx === 4}
                            isHappy={happyIdx === 4}
                        />
                        <path
                            d="M177 176 Q180 180 183 176"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </g>

                    {/* ═════════ KID 6 (BOTTOM-RIGHT): Boy with Side-Parted Hair ═════════ */}
                    <g
                        onClick={() => handleTapKid(5)}
                        className="cursor-pointer"
                    >
                        <rect
                            x="227"
                            y="118"
                            width="90"
                            height="87"
                            fill="transparent"
                        />
                        <path
                            d="M254 205 L254 195 C254 187, 290 187, 290 195 L290 205 Z"
                            fill={yellow}
                            stroke={ink}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx="246"
                            cy="167"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="298"
                            cy="167"
                            r="4"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                        />
                        <circle
                            cx="272"
                            cy="164"
                            r="23.5"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2.2"
                        />
                        <path
                            d="M250 158 C260 154, 270 148, 273 141 C277 148, 286 154, 294 157"
                            fill="none"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M254 151 C261 149, 267 146, 271 141"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        <KidEyes
                            cxLeft={262}
                            cxRight={282}
                            cy={165}
                            svgRef={svgRef}
                            cellCenterX={272}
                            cellCenterY={165}
                            isBlinking={blinkingIdx === 5}
                            isHappy={happyIdx === 5}
                        />
                        <path
                            d="M270 172 Q272 174 274 172"
                            fill="none"
                            stroke={ink}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        <path
                            d="M263 177 C268 179, 276 179, 281 177 C279 184, 265 184, 263 177 Z"
                            fill="var(--bg-card)"
                            stroke={ink}
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                    </g>
                </svg>
            </div>
        </div>
    );
}
