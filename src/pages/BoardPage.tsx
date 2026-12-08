import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Heart, Loader2, Minus, Plus, RefreshCw, Trash2, WifiOff } from 'lucide-react';
import {
  STICKERS,
  loadBoard,
  newId,
  patchBoardItem,
  removeBoardItem,
  saveBoardItem,
  uploadBoardImage,
  type BoardItem,
  type Crop,
  type FrameId,
  type TextBlock,
} from '@/lib/board';
import type { Person } from '@/lib/person';
import { AddMenu, NoteEditor, PhotoEditor, StickerPicker } from '@/components/board/editors';

const NOTE_BASE_WIDTH = 248;

function itemHeight(item: BoardItem): number {
  if (item.kind === 'sticker') return item.width * 1.15;
  if (item.kind === 'note') return item.width * 1.29 + 18;
  return item.width + 42;
}

function randomTilt(): number {
  return Math.round((Math.random() * 6 - 3) * 10) / 10;
}

/* ------------------------------------------------------------------ */
/* One pinned thing                                                    */
/* ------------------------------------------------------------------ */

function BoardItemView({
  item,
  canvasWidth,
  selected,
  onSelect,
  onMove,
  onCommit,
  onScale,
  onRemove,
}: {
  item: BoardItem;
  canvasWidth: number;
  selected: boolean;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
  onCommit: () => void;
  onScale: (factor: number) => void;
  onRemove: () => void;
}) {
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const crop = item.crop;
  const isGlyph = item.kind === 'sticker' && STICKERS.some(sticker => sticker.glyph === item.content);

  const start = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    onSelect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { px: event.clientX, py: event.clientY, x: item.x, y: item.y };
    setDragging(true);
  };
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = (event.clientX - drag.current.px) / Math.max(1, canvasWidth);
    const dy = event.clientY - drag.current.py;
    onMove(
      Math.max(4, Math.min(96, drag.current.x + dx * 100)),
      Math.max(4, drag.current.y + dy),
    );
  };
  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    onCommit();
  };

  return (
    <div
      className={`board-item ${dragging ? 'board-item--dragging' : ''}`}
      style={{
        left: `${item.x}%`,
        top: item.y,
        width: item.width,
        transform: `translateX(-50%) rotate(${item.rotation}deg)`,
        zIndex: selected ? 600 : item.z_index,
      }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      data-testid={`board-item-${item.kind}`}
    >
      {item.kind === 'photo' ? (
        <div
          className={`paper paper-edge frame-${item.frame ?? 'none'} p-2.5`}
          style={{ backgroundColor: item.paper_color ?? '#FBF3DF', borderRadius: item.frame === 'wood' ? 0 : 3 }}
        >
          <div className="relative aspect-square overflow-hidden bg-[#d9cdb4]">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.caption || 'A photo pinned to our board'}
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                style={{
                  transform: `scale(${crop?.zoom ?? 1}) translate(${crop?.x ?? 0}%, ${crop?.y ?? 0}%)`,
                }}
              />
            ) : null}
          </div>
          {item.caption ? (
            <p
              className="hand mt-1.5 px-0.5 text-center leading-tight text-[#4a3728]"
              style={{ fontSize: Math.max(14, item.width * 0.095) }}
            >
              {item.caption}
            </p>
          ) : null}
        </div>
      ) : item.kind === 'note' ? (
        <div
          className="paper paper-edge relative overflow-hidden"
          style={{
            backgroundColor: item.paper_color ?? '#F7E8B8',
            height: item.width * 1.29,
            borderRadius: 3,
          }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]">
            <div className="h-full w-full bg-[repeating-linear-gradient(0deg,transparent_0_26px,#6b4d33_26px_27px)]" />
          </div>
          {(item.text_blocks ?? []).map((block: TextBlock) => (
            <p
              key={block.id}
              className="hand absolute whitespace-pre-wrap break-words leading-tight text-[#4a3728]"
              style={{
                left: `${block.x}%`,
                top: `${block.y}%`,
                width: '80%',
                fontSize: Math.max(10, block.size * (item.width / NOTE_BASE_WIDTH)),
              }}
            >
              {block.text}
            </p>
          ))}
        </div>
      ) : isGlyph ? (
        <div className="sticker-glyph text-center" style={{ fontSize: item.width }}>
          {item.content}
        </div>
      ) : (
        <p
          className="hand select-none text-center leading-[0.95]"
          style={{ fontSize: item.width, color: 'hsl(var(--primary))' }}
        >
          {item.content}
        </p>
      )}

      {selected ? (
        <div
          className="absolute left-1/2 z-[700] flex -translate-x-1/2 items-center gap-1 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-1.5 py-1 shadow-[0_8px_24px_rgba(40,25,8,.25)]"
          style={{ top: '100%', marginTop: 8 }}
          onPointerDown={event => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onScale(1 / 1.18)}
            aria-label="Make smaller"
            className="grid h-8 w-8 place-items-center rounded-full text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            onClick={() => onScale(1.18)}
            aria-label="Make bigger"
            className="grid h-8 w-8 place-items-center rounded-full text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove from the board"
            className="grid h-8 w-8 place-items-center rounded-full text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/10"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The board                                                           */
/* ------------------------------------------------------------------ */

export default function BoardPage({ person }: { person: Person }) {
  const [items, setItems] = useState<BoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'menu' | 'photo' | 'note' | 'sticker' | null>(null);
  const [photo, setPhoto] = useState<{ file: File; dataUrl: string } | null>(null);
  const [canvasWidth, setCanvasWidth] = useState(360);

  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const didJump = useRef(false);

  const refresh = useCallback(async () => {
    const result = await loadBoard();
    setItems(result.items);
    setOffline(!result.online);
    setLoading(false);
    return result.items;
  }, []);

  useEffect(() => {
    let alive = true;
    loadBoard().then(result => {
      if (!alive) return;
      setItems(result.items);
      setOffline(!result.online);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refresh]);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width;
      if (width) setCanvasWidth(width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const boardHeight = useMemo(
    () => items.reduce((height, item) => Math.max(height, item.y + itemHeight(item) + 420), 2300),
    [items],
  );

  // Open the board where the last thing was placed.
  useEffect(() => {
    if (didJump.current || loading) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    didJump.current = true;
    const lowest = items.reduce((y, item) => Math.max(y, item.y), 0);
    scroller.scrollTop = Math.max(0, lowest - 260);
  }, [items, loading]);

  const nextZ = () => items.reduce((z, item) => Math.max(z, item.z_index), 0) + 1;
  const dropY = () => (scrollRef.current?.scrollTop ?? 0) + 180 + Math.round(Math.random() * 90);

  const addItem = async (partial: Partial<BoardItem> & { kind: BoardItem['kind'] }) => {
    const defaults: Omit<BoardItem, 'kind'> = {
      id: newId(),
      x: 50,
      y: dropY(),
      width: 236,
      rotation: randomTilt(),
      z_index: nextZ(),
      paper_color: null,
      frame: null,
      caption: null,
      image_url: null,
      crop: null,
      text_blocks: null,
      content: null,
      font_size: null,
      created_by: person,
      created_at: new Date().toISOString(),
    };
    const item: BoardItem = {
      ...defaults,
      ...partial,
      id: newId(),
      created_by: person,
      created_at: new Date().toISOString(),
    };
    setItems(current => [...current, item]);
    setSheet(null);
    setBusy(true);
    const saved = await saveBoardItem(item);
    setBusy(false);
    if (!saved) setOffline(true);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: Math.max(0, item.y - 280), behavior: 'smooth' });
    });
  };

  const handleFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto({ file, dataUrl: String(reader.result) });
      setSheet('photo');
    };
    reader.readAsDataURL(file);
  };

  const moveItem = (id: string, x: number, y: number) => {
    setItems(current => current.map(item => (item.id === id ? { ...item, x, y } : item)));
  };
  const commitItem = (id: string) => {
    const item = items.find(entry => entry.id === id);
    if (item) void patchBoardItem(id, { x: item.x, y: item.y });
  };
  const scaleItem = (id: string, factor: number) => {
    const item = items.find(entry => entry.id === id);
    if (!item) return;
    const width = Math.round(Math.max(110, Math.min(560, item.width * factor)));
    setItems(current => current.map(entry => (entry.id === id ? { ...entry, width } : entry)));
    void patchBoardItem(id, { width });
  };
  const deleteItem = (id: string) => {
    setItems(current => current.filter(item => item.id !== id));
    setSelectedId(null);
    void removeBoardItem(id);
  };

  return (
    <main data-testid="page-board" className="text-[hsl(var(--foreground))]">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={event => {
          handleFile(event.target.files?.[0] ?? null);
          event.target.value = '';
        }}
        data-testid="input-board-photo"
      />

      <div
        ref={scrollRef}
        className="board-scroll"
        onPointerDown={() => setSelectedId(null)}
        data-testid="board-scroll"
      >
        <div ref={canvasRef} className="board-canvas" style={{ height: boardHeight }}>
          {items.length === 0 && !loading ? (
            <div className="absolute inset-x-0 top-40 flex flex-col items-center px-10 text-center">
              <Heart size={26} className="text-[hsl(var(--primary))]/60" />
              <p className="serif-display mt-3 text-xl">our board is waiting</p>
              <p className="mt-2 text-xs leading-6 text-[hsl(var(--muted-foreground))]">
                Tap the gold plus to pin your first photo, note or sticker.
              </p>
            </div>
          ) : null}

          {items.map(item => (
            <BoardItemView
              key={item.id}
              item={item}
              canvasWidth={canvasWidth}
              selected={selectedId === item.id}
              onSelect={() => setSelectedId(item.id)}
              onMove={(x, y) => moveItem(item.id, x, y)}
              onCommit={() => commitItem(item.id)}
              onScale={factor => scaleItem(item.id, factor)}
              onRemove={() => deleteItem(item.id)}
            />
          ))}
        </div>
      </div>

      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))]/92 px-4 py-2 shadow-[0_10px_30px_rgba(40,25,8,.18)] backdrop-blur-md">
          <Heart size={14} className="text-[hsl(var(--primary))]" />
          <span className="serif-display text-base leading-none">our board</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
            {items.length} {items.length === 1 ? 'memory' : 'memories'}
          </span>
          <button
            type="button"
            onClick={() => void refresh()}
            aria-label="Refresh the board"
            className="grid h-7 w-7 place-items-center rounded-full text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {offline ? (
        <div className="fixed left-1/2 top-20 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[hsl(var(--foreground))]/90 px-3 py-1.5 text-[10px] font-bold text-[hsl(var(--background))]">
          <WifiOff size={12} /> offline — saved on this phone
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setSheet('menu')}
        aria-label="Add to the board"
        className="board-fab fixed right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-[linear-gradient(150deg,#d8b56a,#b3903f)] text-[#2a2010]"
        style={{ bottom: 'max(1.15rem, env(safe-area-inset-bottom))' }}
        data-testid="button-board-add"
      >
        <Plus size={26} strokeWidth={2.6} />
      </button>

      {busy ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/35 backdrop-blur-[2px]">
          <div className="flex items-center gap-2 rounded-full bg-[hsl(var(--card))] px-5 py-3 text-sm font-bold shadow-xl">
            <Loader2 size={16} className="animate-spin" /> sticking it on…
          </div>
        </div>
      ) : null}

      {sheet === 'menu' ? (
        <AddMenu
          onClose={() => setSheet(null)}
          onPick={kind => {
            if (kind === 'photo') {
              setSheet(null);
              fileRef.current?.click();
              return;
            }
            setSheet(kind);
          }}
        />
      ) : null}

      {sheet === 'photo' && photo ? (
        <PhotoEditor
          dataUrl={photo.dataUrl}
          onClose={() => {
            setSheet(null);
            setPhoto(null);
          }}
          onConfirm={async ({ crop, paperColor, frame, caption }: { crop: Crop; paperColor: string; frame: FrameId; caption: string }) => {
            setBusy(true);
            const url = await uploadBoardImage(photo.file);
            setBusy(false);
            await addItem({
              kind: 'photo',
              paper_color: paperColor,
              frame,
              caption: caption || null,
              crop,
              image_url: url,
            });
            setPhoto(null);
          }}
        />
      ) : null}

      {sheet === 'note' ? (
        <NoteEditor
          onClose={() => setSheet(null)}
          onConfirm={({ paperColor, blocks }) =>
            void addItem({
              kind: 'note',
              paper_color: paperColor,
              text_blocks: blocks,
              width: 210,
            })
          }
        />
      ) : null}

      {sheet === 'sticker' ? (
        <StickerPicker
          onClose={() => setSheet(null)}
          onConfirm={({ content, width }) =>
            void addItem({
              kind: 'sticker',
              content,
              width,
              rotation: Math.round((Math.random() * 16 - 8) * 10) / 10,
            })
          }
        />
      ) : null}
    </main>
  );
}
