import * as FileSystem from 'expo-file-system/legacy';
import * as Crypto from 'expo-crypto';
const uuidv4 = () => Crypto.randomUUID();
import { Note, NoteIndex, Folder, Tag } from './types';

const BASE_DIR = `${FileSystem.documentDirectory}notedata/`;
const NOTES_DIR = `${BASE_DIR}notes/`;
const INDEX_FILE = `${BASE_DIR}index.json`;
const FOLDERS_FILE = `${BASE_DIR}folders.json`;
const TAGS_FILE = `${BASE_DIR}tags.json`;

async function ensureDirs() {
  const baseInfo = await FileSystem.getInfoAsync(BASE_DIR);
  if (!baseInfo.exists) {
    await FileSystem.makeDirectoryAsync(BASE_DIR, { intermediates: true });
  }
  const notesInfo = await FileSystem.getInfoAsync(NOTES_DIR);
  if (!notesInfo.exists) {
    await FileSystem.makeDirectoryAsync(NOTES_DIR, { intermediates: true });
  }
}

async function readJsonFile<T>(path: string, fallback: T): Promise<T> {
  const info = await FileSystem.getInfoAsync(path);
  if (!info.exists) return fallback;
  const content = await FileSystem.readAsStringAsync(path);
  return JSON.parse(content) as T;
}

async function writeJsonFile<T>(path: string, data: T): Promise<void> {
  await FileSystem.writeAsStringAsync(path, JSON.stringify(data));
}

// --- Note Index ---

async function readIndex(): Promise<NoteIndex[]> {
  return readJsonFile<NoteIndex[]>(INDEX_FILE, []);
}

async function writeIndex(index: NoteIndex[]): Promise<void> {
  await writeJsonFile(INDEX_FILE, index);
}

// --- Notes ---

export async function getAllNotes(): Promise<Note[]> {
  await ensureDirs();
  const index = await readIndex();
  const notes: Note[] = [];
  for (const entry of index) {
    try {
      const note = await readJsonFile<Note>(`${NOTES_DIR}${entry.id}.json`, null as any);
      if (note) notes.push(note);
    } catch {}
  }
  return notes;
}

export async function getNoteIndex(): Promise<NoteIndex[]> {
  await ensureDirs();
  return readIndex();
}

export async function getNote(id: string): Promise<Note | null> {
  await ensureDirs();
  return readJsonFile<Note | null>(`${NOTES_DIR}${id}.json`, null);
}

export async function createNote(data: {
  title: string;
  content: string;
  folderId?: string | null;
  tags?: string[];
  sourceFile?: string;
}): Promise<Note> {
  await ensureDirs();
  const now = new Date().toISOString();
  const note: Note = {
    id: uuidv4(),
    title: data.title,
    content: data.content,
    folderId: data.folderId ?? null,
    tags: data.tags ?? [],
    createdAt: now,
    updatedAt: now,
    sourceFile: data.sourceFile,
  };

  await writeJsonFile(`${NOTES_DIR}${note.id}.json`, note);

  const index = await readIndex();
  index.unshift({
    id: note.id,
    title: note.title,
    folderId: note.folderId,
    tags: note.tags,
    updatedAt: note.updatedAt,
  });
  await writeIndex(index);

  return note;
}

export async function updateNote(
  id: string,
  data: Partial<Pick<Note, 'title' | 'content' | 'folderId' | 'tags'>>
): Promise<Note | null> {
  await ensureDirs();
  const note = await getNote(id);
  if (!note) return null;

  const updated: Note = {
    ...note,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  await writeJsonFile(`${NOTES_DIR}${id}.json`, updated);

  const index = await readIndex();
  const idx = index.findIndex((e) => e.id === id);
  if (idx !== -1) {
    index[idx] = {
      id: updated.id,
      title: updated.title,
      folderId: updated.folderId,
      tags: updated.tags,
      updatedAt: updated.updatedAt,
    };
  }
  await writeIndex(index);

  return updated;
}

export async function deleteNote(id: string): Promise<void> {
  await ensureDirs();
  const filePath = `${NOTES_DIR}${id}.json`;
  const info = await FileSystem.getInfoAsync(filePath);
  if (info.exists) {
    await FileSystem.deleteAsync(filePath);
  }

  const index = await readIndex();
  const filtered = index.filter((e) => e.id !== id);
  await writeIndex(filtered);
}

// --- Folders ---

export async function getFolders(): Promise<Folder[]> {
  await ensureDirs();
  return readJsonFile<Folder[]>(FOLDERS_FILE, []);
}

export async function createFolder(name: string, color: string): Promise<Folder> {
  await ensureDirs();
  const folders = await getFolders();
  const folder: Folder = { id: uuidv4(), name, color };
  folders.push(folder);
  await writeJsonFile(FOLDERS_FILE, folders);
  return folder;
}

export async function updateFolder(id: string, data: Partial<Pick<Folder, 'name' | 'color'>>): Promise<Folder | null> {
  await ensureDirs();
  const folders = await getFolders();
  const idx = folders.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  folders[idx] = { ...folders[idx], ...data };
  await writeJsonFile(FOLDERS_FILE, folders);
  return folders[idx];
}

export async function deleteFolder(id: string): Promise<void> {
  await ensureDirs();
  const folders = await getFolders();
  await writeJsonFile(FOLDERS_FILE, folders.filter((f) => f.id !== id));
  // Move notes in this folder to uncategorized
  const index = await readIndex();
  let changed = false;
  for (const entry of index) {
    if (entry.folderId === id) {
      entry.folderId = null;
      changed = true;
      const note = await getNote(entry.id);
      if (note) {
        await writeJsonFile(`${NOTES_DIR}${entry.id}.json`, { ...note, folderId: null });
      }
    }
  }
  if (changed) await writeIndex(index);
}

// --- Tags ---

export async function getTags(): Promise<Tag[]> {
  await ensureDirs();
  return readJsonFile<Tag[]>(TAGS_FILE, []);
}

export async function createTag(name: string, color: string): Promise<Tag> {
  await ensureDirs();
  const tags = await getTags();
  const tag: Tag = { id: uuidv4(), name, color };
  tags.push(tag);
  await writeJsonFile(TAGS_FILE, tags);
  return tag;
}

export async function deleteTag(id: string): Promise<void> {
  await ensureDirs();
  const tags = await getTags();
  await writeJsonFile(TAGS_FILE, tags.filter((t) => t.id !== id));
  // Remove tag from all notes
  const index = await readIndex();
  let changed = false;
  for (const entry of index) {
    if (entry.tags.includes(id)) {
      entry.tags = entry.tags.filter((t) => t !== id);
      changed = true;
      const note = await getNote(entry.id);
      if (note) {
        await writeJsonFile(`${NOTES_DIR}${entry.id}.json`, {
          ...note,
          tags: note.tags.filter((t) => t !== id),
        });
      }
    }
  }
  if (changed) await writeIndex(index);
}
