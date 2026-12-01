import React, { useState } from "react";
import { Copy, Check, Bone } from "lucide-react";
import DoodleCharacter from "./DoodleCharacter";
import {
    DoodleHair,
    DoodleExpression,
    DoodleHeadwear,
    DoodleOutfit,
    DoodleProp,
    DoodleMotion,
} from "../lib/doodleRig";

const HAIR_OPTIONS: { id: DoodleHair; label: string }[] = [
    { id: "ponytail", label: "Đuôi ngựa" },
    { id: "twin-pigtails", label: "2 bím" },
    { id: "bob", label: "Tóc bob" },
    { id: "spiky", label: "Tóc chỏm" },
    { id: "curly-cloud", label: "Tóc xù" },
    { id: "wavy", label: "Tóc xõa" },
    { id: "tufts", label: "3 chỏm" },
];

const EXPRESSION_OPTIONS: { id: DoodleExpression; label: string }[] = [
    { id: "happy", label: "Cười tươi" },
    { id: "excited", label: "Háo hức > <" },
    { id: "closed-smile", label: "Cười hiền" },
    { id: "wink", label: "Nháy mắt" },
    { id: "surprised", label: "Ngạc nhiên" },
    { id: "thinking", label: "Suy nghĩ" },
];

const HEADWEAR_OPTIONS: { id: DoodleHeadwear; label: string }[] = [
    { id: "none", label: "Không" },
    { id: "crown", label: "Vương miện" },
    { id: "beanie", label: "Mũ len" },
    { id: "cap", label: "Mũ lưỡi trai" },
    { id: "headband", label: "Băng đô" },
    { id: "grad-cap", label: "Mũ tốt nghiệp" },
];

const OUTFIT_OPTIONS: { id: DoodleOutfit; label: string }[] = [
    { id: "dress", label: "Váy chữ A" },
    { id: "shorts", label: "Áo + Quần" },
    { id: "romper", label: "Yếm cúc" },
    { id: "tutu", label: "Váy ba-lê" },
    { id: "blouse-skirt", label: "Sơ mi Cô giáo" },
];

const COLOR_OPTIONS: { hex: string; label: string }[] = [
    { hex: "#FCD22D", label: "Vàng" },
    { hex: "#88BDA4", label: "Xanh xô thơm" },
    { hex: "#F7B7B7", label: "Hồng phấn" },
    { hex: "#93C5FD", label: "Xanh trời" },
    { hex: "#F5A623", label: "Cam ấm" },
    { hex: "#C4B5FD", label: "Tím pastel" },
];

const PROP_OPTIONS: { id: DoodleProp; label: string }[] = [
    { id: "none", label: "Không" },
    { id: "candy", label: "Cầm kẹo 🍭" },
    { id: "pointer", label: "Que chỉ bảng" },
    { id: "book", label: "Sách Toán" },
    { id: "chalk", label: "Viên phấn" },
    { id: "balloon", label: "Bóng bay" },
    { id: "star-wand", label: "Đũa sao" },
];

const MOTION_OPTIONS: { id: DoodleMotion; label: string }[] = [
    { id: "walk", label: "Đi bộ" },
    { id: "idle", label: "Đứng thở" },
    { id: "wave", label: "Vẫy tay" },
    { id: "jump", label: "Nhảy vui" },
    { id: "dance", label: "Múa" },
    { id: "cheer", label: "Reo mừng" },
];

export default function DoodleCharacterStudio() {
    // Default directly to the user's exact fun example:
    // đội vương miện, đang cười, đang đi bộ, mặc áo màu vàng, cầm cái kẹo!
    const [hair, setHair] = useState<DoodleHair>("ponytail");
    const [expression, setExpression] = useState<DoodleExpression>("happy");
    const [headwear, setHeadwear] = useState<DoodleHeadwear>("crown");
    const [outfit, setOutfit] = useState<DoodleOutfit>("dress");
    const [outfitColor, setOutfitColor] = useState("#FCD22D");
    const [prop, setProp] = useState<DoodleProp>("candy");
    const [motion, setMotion] = useState<DoodleMotion>("walk");
    const [glasses, setGlasses] = useState(false);
    const [showSkeleton, setShowSkeleton] = useState(false);
    const [copied, setCopied] = useState(false);

    const jsxCode = `<DoodleCharacter
  hair="${hair}"
  expression="${expression}"
  headwear="${headwear}"
  outfit="${outfit}"
  outfitColor="${outfitColor}"
  prop="${prop}"
  motion="${motion}"${glasses ? "\n  glasses" : ""}
/>`;

    const handleCopy = () => {
        navigator.clipboard?.writeText(jsxCode);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
    };

    const pillCls = (active: boolean) =>
        `px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
            active
                ? "bg-brand-500 text-white border-brand-500"
                : "bg-bg-base text-slate-600 dark:text-slate-300 border-slate-200 hover:border-brand-300"
        }`;

    return (
        <div className="w-full max-w-5xl mx-auto pt-4 select-none text-left">
            <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-6">
                {/* Studio Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-slate-200 pb-4">
                    <div>
                        <h2 className="font-serif font-bold text-2xl sm:text-3xl text-brand-600 dark:text-brand-300 tracking-tight">
                            Xưởng Tạo Nhân Vật Khớp Cố Định (FK Rig).
                        </h2>
                        <p className="font-note text-base text-slate-500 dark:text-slate-400">
                            Tùy biến tóc · biểu cảm · vương miện · màu áo · đạo
                            cụ · chuyển động — khớp xương tính bằng Forward
                            Kinematics không bao giờ rời nét ✎
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowSkeleton((s) => !s)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                showSkeleton
                                    ? "bg-rose-500 text-white border-rose-500"
                                    : "bg-bg-base text-slate-600 dark:text-slate-300 border-slate-200 hover:border-brand-300"
                            }`}
                        >
                            <Bone className="w-3.5 h-3.5" />
                            <span>
                                {showSkeleton
                                    ? "Ẩn khung xương FK"
                                    : "Soi khớp xương FK"}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all cursor-pointer"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Đã copy JSX</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy JSX</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* 2-Column Studio Body */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    {/* LEFT: Live Preview Stage */}
                    <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-bg-base border border-dashed border-slate-300 min-h-[290px]">
                        <DoodleCharacter
                            hair={hair}
                            expression={expression}
                            headwear={headwear}
                            outfit={outfit}
                            outfitColor={outfitColor}
                            prop={prop}
                            glasses={glasses}
                            motion={motion}
                            size={200}
                            showSkeleton={showSkeleton}
                        />
                        <p className="mt-3 text-[11px] font-mono text-slate-400">
                            {showSkeleton
                                ? "Điểm xanh = khớp FK khóa chặt (0% lệch)"
                                : "Đang chạy bộ giải khớp 2D Forward Kinematics"}
                        </p>
                    </div>

                    {/* RIGHT: Modular Controls */}
                    <div className="lg:col-span-7 space-y-3.5">
                        {/* Motion */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Chuyển động
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {MOTION_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setMotion(opt.id)}
                                        className={pillCls(motion === opt.id)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Hair + Glasses */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Kiểu tóc &amp; Kính
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {HAIR_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setHair(opt.id)}
                                        className={pillCls(hair === opt.id)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => setGlasses((g) => !g)}
                                    className={pillCls(glasses)}
                                >
                                    {glasses ? "Đang đeo kính ✓" : "+ Đeo kính"}
                                </button>
                            </div>
                        </div>

                        {/* Headwear */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Phụ kiện đầu
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {HEADWEAR_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setHeadwear(opt.id)}
                                        className={pillCls(headwear === opt.id)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Expression */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Biểu cảm
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {EXPRESSION_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setExpression(opt.id)}
                                        className={pillCls(
                                            expression === opt.id,
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Outfit & Color */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Trang phục &amp; Màu áo
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {OUTFIT_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setOutfit(opt.id)}
                                        className={pillCls(outfit === opt.id)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                                <div className="flex items-center gap-1.5 pl-2">
                                    {COLOR_OPTIONS.map((c) => (
                                        <button
                                            key={c.hex}
                                            type="button"
                                            title={c.label}
                                            onClick={() =>
                                                setOutfitColor(c.hex)
                                            }
                                            className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                                                outfitColor === c.hex
                                                    ? "border-slate-900 dark:border-white scale-110"
                                                    : "border-slate-200 hover:scale-105"
                                            }`}
                                            style={{ backgroundColor: c.hex }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Hand Prop */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Đạo cụ cầm tay (khóa vào khớp tay)
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {PROP_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setProp(opt.id)}
                                        className={pillCls(prop === opt.id)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
