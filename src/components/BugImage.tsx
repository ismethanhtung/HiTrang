import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { getBugImage } from "../lib/supabaseService";

function useImageUrl(image: Blob | null) {
    const [url, setUrl] = useState("");
    useEffect(() => {
        if (!image) {
            setUrl("");
            return;
        }
        const next = URL.createObjectURL(image);
        setUrl(next);
        return () => URL.revokeObjectURL(next);
    }, [image]);
    return url;
}

export function BugImageInput({ image, onChange }: {
    image: File | null;
    onChange: (image: File | null) => void;
}) {
    const [dragging, setDragging] = useState(false);
    const [error, setError] = useState("");
    const url = useImageUrl(image);

    function select(files: FileList | null) {
        if (!files?.length) return;
        const file = files[0];
        if (files.length !== 1 || !["image/jpeg", "image/png"].includes(file.type)) {
            setError("Vui lòng chọn một ảnh PNG hoặc JPEG.");
        } else if (!file.size || file.size > 5 * 1024 * 1024) {
            setError("Ảnh phải có dung lượng từ 1 byte đến 5 MB.");
        } else {
            onChange(file);
            setError("");
        }
    }

    return (
        <div>
            <label
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    select(event.dataTransfer.files);
                }}
                className={`flex cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed p-3 text-xs focus-within:ring-2 focus-within:ring-brand-400 ${dragging ? "border-brand-500 bg-brand-100" : "border-brand-300 bg-bg-card"}`}
            >
                <input type="file" accept="image/png,image/jpeg" className="sr-only"
                    aria-label="Chọn ảnh báo lỗi"
                    onChange={(event) => {
                        select(event.target.files);
                        event.target.value = "";
                    }}
                />
                {image && url ? (
                    <img className="size-14 rounded-lg object-contain" src={url} alt="Ảnh đính kèm" />
                ) : <ImagePlus size={21} className="text-brand-500" />}
                <span className="min-w-0">
                    <span className="block truncate font-semibold">{image ? image.name : "Kéo thả hoặc chọn ảnh"}</span>
                    <span className="mt-1 block text-text-secondary">{image ? "Chọn ảnh khác" : "PNG, JPEG · Tối đa 5 MB"}</span>
                </span>
            </label>
            {image && <button type="button" className="mt-1 py-1 text-xs font-semibold text-rose-600"
                onClick={() => { onChange(null); setError(""); }}>Gỡ ảnh</button>}
            {error && <p role="alert" className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

export function BugImageViewer({ id }: { id: string }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [image, setImage] = useState<Blob | null>(null);
    const [error, setError] = useState(false);
    const url = useImageUrl(image);

    async function open() {
        const modal = dialog.current;
        if (!modal) return;
        setError(false);
        modal.showModal();
        try {
            const blob = await getBugImage(id);
            if (modal.open) setImage(blob);
        } catch {
            if (modal.open) setError(true);
        }
    }

    return (
        <>
            <button onClick={open} className="mt-2 text-xs font-bold text-brand-500 hover:underline">Xem ảnh đính kèm</button>
            <dialog ref={dialog} onClose={() => setImage(null)}
                className="m-auto max-h-[90dvh] max-w-[94vw] rounded-2xl bg-bg-card p-4 text-text-primary backdrop:bg-black/60">
                <div className="mb-3 flex items-center justify-between gap-8 font-semibold">
                    Ảnh đính kèm
                    <button aria-label="Đóng ảnh" onClick={() => dialog.current?.close()}><X size={20} /></button>
                </div>
                {url ? <img src={url} alt="Ảnh báo lỗi" className="max-h-[75dvh] object-contain" />
                    : <p>{error ? "Không thể tải ảnh." : "Đang tải ảnh…"}</p>}
            </dialog>
        </>
    );
}
