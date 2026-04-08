export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  sourceFile?: string;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface NoteIndex {
  id: string;
  title: string;
  folderId: string | null;
  tags: string[];
  updatedAt: string;
}

export interface SearchResult {
  noteId: string;
  noteTitle: string;
  folderId: string | null;
  matchedParagraphs: MatchedParagraph[];
  matchCount: number;
}

export interface MatchedParagraph {
  text: string;
  highlightRanges: HighlightRange[];
}

export interface HighlightRange {
  start: number;
  end: number;
}

export const DEFAULT_FOLDER_COLORS = [
  '#4A90D9', '#E74C3C', '#2ECC71', '#F39C12',
  '#9B59B6', '#1ABC9C', '#E67E22', '#3498DB',
];

export const DEFAULT_TAG_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
];
