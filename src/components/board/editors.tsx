import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Check, ImagePlus, Minus, Plus, Sticker, StickyNote, Trash2, Type, X } from 'lucide-react';
import {
  FRAMES,
  PAPER_COLORS,
  STICKERS,
  newId,
  type Crop,
  type FrameId,
  type TextBlock,
} from '@/lib/board';

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
      onPointerDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-testid="modal-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-2xl sm:rounded-[28px]"
      >
        <header className="flex items-center justify-between border-b border-[hsl(var(--border))] px-5 py-3.5">
          <h2 className="serif-display text-xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
          >
            <X size={17} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer ? (
          <footer
            className="border-t border-[hsl(var(--border))] px-5 py-3.5"
            style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
          >
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--primary))] px-5 py-3 text-sm font-extrabold text-[hsl(var(--primary-foreground))] disabled:opacity-50"
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Add menu                                                            */
/* ------------------------------------------------------------------ */

export function AddMenu({
  onClose,
  onPick,
}: {
  onClose: () => void;
  onPick: (kind: 'photo' | 'note' | 'sticker') => void;
}) {
  const options = [
    { kind: 'photo' as const, label: 'A photo', hint: 'On its own little paper', icon: <ImagePlus size={22} /> },
    { kind: 'note' as const, label: 'A note', hint: 'Write something on paper', icon: <StickyNote size={22} /> },
    { kind: 'sticker' as const, label: 'A sticker', hint: 'Love stickers or your words', icon: <Sticker size={22} /> },
  ];

  return (
    <Modal title="Add to the board" onClose={onClose}>
      <div className="space-y-3">
        {options.map(option => (
          <button
            key={option.kind}
            type="button"
            onClick={() => onPick(option.kind)}
            className="flex w-full items-center gap-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 py-3.5 text-left transition active:scale-[.99]"
            data-testid={`button-add-${option.kind}`}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[hsl(var(--primary))]/12 text-[hsl(var(--primary))]">
              {option.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold">{option.label}</span>
              <span className="block text-xs text-[hsl(var(--muted-foreground))]">{option.hint}</span>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Photo on paper                                                      */
/* ------------------------------------------------------------------ */

export function PhotoEditor({
  dataUrl,
  onClose,
  onConfirm,
}: {
  dataUrl: string;
  onClose: () => void;
  onConfirm: (payload: { crop: Crop; paperColor: string; frame: FrameId; caption: string }) => void;
}) {
  const [crop, setCrop] = useState<Crop>({ zoom: 1, x: 0, y: 0 });
  const [paperColor, setPaperColor] = useState<string>(PAPER_COLORS[0].value);
  const [frame, setFrame] = useState<FrameId>('gold');
  const [caption, setCaption] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { px: event.clientX, py: event.clientY, x: crop.x, y: crop.y };
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current || !boxRef.current) return;
    const width = boxRef.current.clientWidth || 1;
    const dx = ((event.clientX - drag.current.px) / width) * 100;
    const dy = ((event.clientY - drag.current.py) / width) * 100;
    setCrop(current => ({
      ...current,
      x: Math.max(-60, Math.min(60, drag.current!.x + dx)),
      y: Math.max(-60, Math.min(60, drag.current!.y + dy)),
    }));
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <Modal
      title="Photo on paper"
      onClose={onClose}
      footer={
        <PrimaryButton onClick={() => onConfirm({ crop, paperColor, frame, caption: caption.trim() })}>
          <Check size={16} /> Stick it on the board
        </PrimaryButton>
      }
    >
      <p className="mb-4 text-center text-xs text-[hsl(var(--muted-foreground))]">
        Drag the photo to move it inside the frame, and pinch-slide to zoom.
      </p>

      <div className="flex justify-center">
        <div
          className={`paper paper-edge frame-${frame} w-[248px] p-2.5`}
          style={{ ['--paper' as string]: paperColor, backgroundColor: paperColor }}
          data-testid="photo-preview-paper"
        >
          <div
            ref={boxRef}
            className="relative aspect-square cursor-grab touch-none overflow-hidden bg-[#cdbfa6] active:cursor-grabbing"
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <img
              src={dataUrl}
              alt="Your photo"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ transform: `scale(${crop.zoom}) translate(${crop.x}%, ${crop.y}%)` }}
            />
          </div>
          <p className="hand mt-2 flex min-h-[30px] items-center justify-center px-1 text-center text-[20px] leading-tight text-[#4a3728]">
            {caption || 'a little memory'}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-[hsl(var(--muted-foreground))]">
          <span>Zoom</span>
          <span>{crop.zoom.toFixed(1)}×</span>
        </div>
        <input
          type="range"
          min={1}
          max={2.6}
          step={0.1}
          value={crop.zoom}
          onChange={event => setCrop(current => ({ ...current, zoom: Number(event.target.value) }))}
          className="w-full accent-[hsl(var(--primary))]"
          aria-label="Zoom photo"
        />
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-bold text-[hsl(var(--muted-foreground))]">Paper colour</p>
        <div className="flex flex-wrap gap-2">
          {PAPER_COLORS.map(color => (
            <button
              key={color.id}
              type="button"
              aria-label={color.label}
              onClick={() => setPaperColor(color.value)}
              className={`h-9 w-9 rounded-full border-2 transition ${
                paperColor === color.value
                  ? 'border-[hsl(var(--primary))] scale-105'
                  : 'border-black/10'
              }`}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-bold text-[hsl(var(--muted-foreground))]">Frame</p>
        <div className="flex flex-wrap gap-2">
          {FRAMES.map(option => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFrame(option.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                frame === option.id
                  ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/12 text-[hsl(var(--primary))]'
                  : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-5 block space-y-1.5">
        <span className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Writing under the photo</span>
        <input
          value={caption}
          onChange={event => setCaption(event.target.value.slice(0, 80))}
          placeholder="us, that day"
          className="hand w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-3 py-2.5 text-lg outline-none focus:border-[hsl(var(--primary))]"
          data-testid="input-photo-caption"
        />
      </label>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Notes                                                               */
/* ------------------------------------------------------------------ */

export function NoteEditor({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: (payload: { paperColor: string; blocks: TextBlock[] }) => void;
}) {
  const [paperColor, setPaperColor] = useState<string>(PAPER_COLORS[6].value);
  const [blocks, setBlocks] = useState<TextBlock[]>([
    { id: newId(), text: '', x: 12, y: 18, size: 20 },
  ]);
  const [selected, setSelected] = useState<string | null>(blocks[0]?.id ?? null);
  const paperRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number } | null>(null);

  const update = (id: string, patch: Partial<TextBlock>) =>
    setBlocks(current => current.map(block => (block.id === id ? { ...block, ...patch } : block)));

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>, block: TextBlock) => {
    event.stopPropagation();
    setSelected(block.id);
    drag.current = { id: block.id, px: event.clientX, py: event.clientY, x: block.x, y: block.y };
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current || !paperRef.current) return;
    const rect = paperRef.current.getBoundingClientRect();
    const dx = ((event.clientX - drag.current.px) / rect.width) * 100;
    const dy = ((event.clientY - drag.current.py) / rect.height) * 100;
    const { id, x, y } = drag.current;
    update(id, {
      x: Math.max(2, Math.min(74, x + dx)),
      y: Math.max(2, Math.min(88, y + dy)),
    });
  };
  const endDrag = () => {
    drag.current = null;
  };

  const filled = blocks.filter(block => block.text.trim().length > 0);
  const active = blocks.find(block => block.id === selected) ?? null;

  return (
    <Modal
      title="A little note"
      onClose={onClose}
      footer={
        <PrimaryButton
          disabled={filled.length === 0}
          onClick={() => onConfirm({ paperColor, blocks: filled })}
        >
          <Check size={16} /> Place it on the board
        </PrimaryButton>
      }
    >
      <p className="mb-4 text-center text-xs text-[hsl(var(--muted-foreground))]">
        Write on the paper, then drag each piece of writing wherever you like.
      </p>

      <div className="flex justify-center">
        <div
          ref={paperRef}
          className="paper paper-edge frame-none relative w-[248px] overflow-hidden"
          style={{ height: 320, ['--paper' as string]: paperColor, backgroundColor: paperColor }}
          onPointerDown={() => setSelected(null)}
          data-testid="note-preview-paper"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]">
            <div className="h-full w-full bg-[repeating-linear-gradient(0deg,transparent_0_26px,#6b4d33_26px_27px)]" />
          </div>
          {blocks.map(block => (
            <div
              key={block.id}
              onPointerDown={event => startDrag(event, block)}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`absolute touch-none px-1 ${
                selected === block.id ? 'rounded-md ring-2 ring-[hsl(var(--primary))]/50' : ''
              }`}
              style={{ left: `${block.x}%`, top: `${block.y}%`, width: '80%' }}
            >
              <span
                className="hand block whitespace-pre-wrap break-words leading-tight text-[#4a3728]"
                style={{ fontSize: block.size }}
              >
                {block.text || 'new line…'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {blocks.map((block, index) => (
          <div key={block.id} className="flex items-start gap-2">
            <textarea
              value={block.text}
              onFocus={() => setSelected(block.id)}
              onChange={event => update(block.id, { text: event.target.value.slice(0, 120) })}
              rows={2}
              placeholder={index === 0 ? 'Write something to keep…' : 'Another line…'}
              className="min-h-[52px] flex-1 resize-none rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-3 py-2 text-sm outline-none focus:border-[hsl(var(--primary))]"
            />
            <button
              type="button"
              onClick={() => {
                setBlocks(current => current.filter(item => item.id !== block.id));
                if (selected === block.id) setSelected(null);
              }}
              aria-label="Remove this note line"
              className="mt-1 grid h-8 w-8 place-items-center rounded-lg text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))]"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            const block = { id: newId(), text: '', x: 12, y: Math.min(80, 20 + blocks.length * 14), size: 18 };
            setBlocks(current => [...current, block]);
            setSelected(block.id);
          }}
          className="flex items-center gap-1.5 rounded-xl border border-dashed border-[hsl(var(--border))] px-3 py-2 text-xs font-bold text-[hsl(var(--muted-foreground))]"
        >
          <Plus size={14} /> Add another line
        </button>
      </div>

      {active ? (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[hsl(var(--muted))] px-3 py-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-[hsl(var(--muted-foreground))]">
            <Type size={14} /> Text size
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Smaller text"
              onClick={() => update(active.id, { size: Math.max(12, active.size - 2) })}
              className="grid h-8 w-8 place-items-center rounded-full bg-[hsl(var(--card))]"
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center text-xs font-bold">{active.size}</span>
            <button
              type="button"
              aria-label="Bigger text"
              onClick={() => update(active.id, { size: Math.min(42, active.size + 2) })}
              className="grid h-8 w-8 place-items-center rounded-full bg-[hsl(var(--card))]"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-4">
        <p className="mb-2 text-xs font-bold text-[hsl(var(--muted-foreground))]">Paper colour</p>
        <div className="flex flex-wrap gap-2">
          {PAPER_COLORS.map(color => (
            <button
              key={color.id}
              type="button"
              aria-label={color.label}
              onClick={() => setPaperColor(color.value)}
              className={`h-9 w-9 rounded-full border-2 transition ${
                paperColor === color.value ? 'border-[hsl(var(--primary))] scale-105' : 'border-black/10'
              }`}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Stickers                                                            */
/* ------------------------------------------------------------------ */

export function StickerPicker({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: (payload: { content: string; width: number }) => void;
}) {
  const [custom, setCustom] = useState('');
  const [size, setSize] = useState(110);

  return (
    <Modal title="Stickers" onClose={onClose}>
      <p className="mb-3 text-xs text-[hsl(var(--muted-foreground))]">
        Tap one and it goes straight onto the board. Stickers sit on their own, no paper.
      </p>
      <div className="grid grid-cols-5 gap-2">
        {STICKERS.map(sticker => (
          <button
            key={sticker.id}
            type="button"
            aria-label={sticker.label}
            onClick={() => onConfirm({ content: sticker.glyph, width: 96 })}
            className="grid aspect-square place-items-center rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-3xl transition active:scale-95"
          >
            <span className="sticker-glyph">{sticker.glyph}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-4">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[hsl(var(--muted-foreground))]">
          <Type size={14} /> Or write your own sticker
        </p>
        <input
          value={custom}
          onChange={event => setCustom(event.target.value.slice(0, 40))}
          placeholder="good luck, habibti"
          className="hand w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--card))] px-3 py-2.5 text-xl outline-none focus:border-[hsl(var(--primary))]"
          data-testid="input-custom-sticker"
        />
        <div className="mt-3 flex items-center gap-3">
          <input
            type="range"
            min={18}
            max={34}
            value={size / 6}
            onChange={event => setSize(Number(event.target.value) * 6)}
            className="flex-1 accent-[hsl(var(--primary))]"
            aria-label="Sticker text size"
          />
          <button
            type="button"
            disabled={!custom.trim()}
            onClick={() => onConfirm({ content: custom.trim(), width: size })}
            className="rounded-xl bg-[hsl(var(--primary))] px-4 py-2 text-xs font-extrabold text-[hsl(var(--primary-foreground))] disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </div>
    </Modal>
  );
}
