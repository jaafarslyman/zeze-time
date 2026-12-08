import { BOARD_BUCKET, BOARD_TABLE, supabase } from '@/lib/supabase';

export type BoardKind = 'photo' | 'note' | 'sticker';

export interface TextBlock {
  id: string;
  text: string;
  /** Position inside the paper, in percent. */
  x: number;
  y: number;
  /** Font size in pixels at the paper's base width. */
  size: number;
}

export interface Crop {
  /** 1 = fit, 2.5 = zoomed in. */
  zoom: number;
  /** Offset in percent of the image's own size. */
  x: number;
  y: number;
}

export interface BoardItem {
  id: string;
  kind: BoardKind;
  /** Horizontal centre, as a percentage of the board width. */
  x: number;
  /** Distance from the board's top edge, in pixels. */
  y: number;
  /** Width in pixels. */
  width: number;
  rotation: number;
  z_index: number;
  paper_color: string | null;
  frame: string | null;
  caption: string | null;
  image_url: string | null;
  crop: Crop | null;
  text_blocks: TextBlock[] | null;
  content: string | null;
  font_size: number | null;
  created_by: string | null;
  created_at: string;
}

export const PAPER_COLORS = [
  { id: 'cream', value: '#FBF3DF', label: 'Cream' },
  { id: 'blush', value: '#F8DFE4', label: 'Blush' },
  { id: 'rose', value: '#EFC3CC', label: 'Rose' },
  { id: 'sage', value: '#E3E7D3', label: 'Sage' },
  { id: 'sky', value: '#DDE8EF', label: 'Sky' },
  { id: 'lilac', value: '#E7DFF0', label: 'Lilac' },
  { id: 'butter', value: '#F7E8B8', label: 'Butter' },
  { id: 'kraft', value: '#E4CFB0', label: 'Kraft' },
] as const;

export const FRAMES = [
  { id: 'none', label: 'No frame' },
  { id: 'gold', label: 'Gold' },
  { id: 'lace', label: 'Lace' },
  { id: 'tape', label: 'Tape' },
  { id: 'wood', label: 'Wood' },
] as const;

export type FrameId = (typeof FRAMES)[number]['id'];

export const STICKERS = [
  { id: 'heart', glyph: '❤️', label: 'Love' },
  { id: 'rose', glyph: '🌹', label: 'Rose' },
  { id: 'letter', glyph: '💌', label: 'Letter' },
  { id: 'kiss', glyph: '💋', label: 'Kiss' },
  { id: 'tulip', glyph: '🌷', label: 'Tulip' },
  { id: 'sparkles', glyph: '✨', label: 'Sparkles' },
  { id: 'butterfly', glyph: '🦋', label: 'Butterfly' },
  { id: 'ribbon', glyph: '🎀', label: 'Ribbon' },
  { id: 'hearts', glyph: '💞', label: 'Two hearts' },
  { id: 'bear', glyph: '🧸', label: 'Bear' },
  { id: 'strawberry', glyph: '🍓', label: 'Strawberry' },
  { id: 'moon', glyph: '🌙', label: 'Moon' },
  { id: 'star', glyph: '⭐', label: 'Star' },
  { id: 'flower', glyph: '🌸', label: 'Blossom' },
  { id: 'hug', glyph: '🫶', label: 'Hug' },
  { id: 'ring', glyph: '💍', label: 'Ring' },
  { id: 'cherry', glyph: '🍒', label: 'Cherries' },
  { id: 'coffee', glyph: '☕', label: 'Coffee' },
] as const;

const LOCAL_KEY = 'alar.board.v1';

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalize(row: Record<string, unknown>): BoardItem {
  return {
    id: String(row.id),
    kind: (row.kind as BoardKind) ?? 'photo',
    x: Number(row.x ?? 50),
    y: Number(row.y ?? 120),
    width: Number(row.width ?? 230),
    rotation: Number(row.rotation ?? 0),
    z_index: Number(row.z_index ?? 1),
    paper_color: (row.paper_color as string | null) ?? null,
    frame: (row.frame as string | null) ?? null,
    caption: (row.caption as string | null) ?? null,
    image_url: (row.image_url as string | null) ?? null,
    crop: (row.crop as Crop | null) ?? null,
    text_blocks: (row.text_blocks as TextBlock[] | null) ?? null,
    content: (row.content as string | null) ?? null,
    font_size: row.font_size == null ? null : Number(row.font_size),
    created_by: (row.created_by as string | null) ?? null,
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export function readLocalBoard(): BoardItem[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(item => normalize(item as Record<string, unknown>)) : [];
  } catch {
    return [];
  }
}

function writeLocalBoard(items: BoardItem[]) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
  } catch {
    // The board still lives in Supabase; local storage is only a cache.
  }
}

/** Loads the shared board, falling back to this phone's cache when offline. */
export async function loadBoard(): Promise<{ items: BoardItem[]; online: boolean }> {
  try {
    const { data, error } = await supabase
      .from(BOARD_TABLE)
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    const items = (data ?? []).map(row => normalize(row as Record<string, unknown>));
    writeLocalBoard(items);
    return { items, online: true };
  } catch (error) {
    console.warn('[alar] board load fell back to local cache', error);
    return { items: readLocalBoard(), online: false };
  }
}

export async function saveBoardItem(item: BoardItem): Promise<boolean> {
  const local = readLocalBoard().filter(existing => existing.id !== item.id);
  writeLocalBoard([...local, item]);
  try {
    const { error } = await supabase.from(BOARD_TABLE).upsert(item);
    if (error) throw error;
    return true;
  } catch (error) {
    console.warn('[alar] board item kept locally only', error);
    return false;
  }
}

export async function patchBoardItem(id: string, patch: Partial<BoardItem>): Promise<void> {
  writeLocalBoard(readLocalBoard().map(item => (item.id === id ? { ...item, ...patch } : item)));
  try {
    const { error } = await supabase.from(BOARD_TABLE).update(patch).eq('id', id);
    if (error) throw error;
  } catch (error) {
    console.warn('[alar] board update kept locally only', error);
  }
}

export async function removeBoardItem(id: string): Promise<void> {
  writeLocalBoard(readLocalBoard().filter(item => item.id !== id));
  try {
    const { error } = await supabase.from(BOARD_TABLE).delete().eq('id', id);
    if (error) throw error;
  } catch (error) {
    console.warn('[alar] board delete kept locally only', error);
  }
}

/** Shrinks a phone photo before upload so the board stays quick to load. */
async function shrinkImage(file: File, maxSize = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) return file;
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise(resolve =>
    canvas.toBlob(blob => resolve(blob ?? file), 'image/jpeg', 0.86),
  );
}

/**
 * Uploads a photo to Supabase Storage and returns its public URL.
 * If the network or bucket is unavailable the photo is returned as a data URL
 * so it can still be pinned to the board on this phone.
 */
export async function uploadBoardImage(file: File): Promise<string> {
  const blob = await shrinkImage(file);
  const path = `board/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  try {
    const { error } = await supabase.storage
      .from(BOARD_BUCKET)
      .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from(BOARD_BUCKET).getPublicUrl(path);
    if (data.publicUrl) return data.publicUrl;
    throw new Error('No public URL returned');
  } catch (error) {
    console.warn('[alar] image upload failed, using local data URL', error);
    return blobToDataUrl(blob);
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read image'));
    reader.readAsDataURL(blob);
  });
}

export function frameClass(frame: string | null): string {
  return `frame-${frame ?? 'none'}`;
}
