import { Note, SearchResult, MatchedParagraph, HighlightRange } from './types';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findHighlightRanges(text: string, keyword: string): HighlightRange[] {
  const ranges: HighlightRange[] = [];
  const regex = new RegExp(escapeRegex(keyword), 'gi');
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  return ranges;
}

function splitIntoParagraphs(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export function searchNotes(notes: Note[], query: string): SearchResult[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const keywords = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const note of notes) {
    const titleLower = note.title.toLowerCase();
    const contentLower = note.content.toLowerCase();
    const combined = titleLower + ' ' + contentLower;

    // All keywords must appear somewhere in title OR content
    const allKeywordsMatch = keywords.every((kw) => combined.includes(kw));
    if (!allKeywordsMatch) continue;

    const matchedParagraphs: MatchedParagraph[] = [];
    let matchCount = 0;

    // If title matches any keyword, show title as first "paragraph"
    const titleMatchRanges: HighlightRange[] = [];
    for (const kw of keywords) {
      const ranges = findHighlightRanges(note.title, kw);
      titleMatchRanges.push(...ranges);
      matchCount += ranges.length;
    }
    if (titleMatchRanges.length > 0) {
      titleMatchRanges.sort((a, b) => a.start - b.start);
      matchedParagraphs.push({
        text: `📌 ${note.title}`,
        highlightRanges: titleMatchRanges.map((r) => ({
          start: r.start + 3, // offset for "📌 " (3 chars with space)
          end: r.end + 3,
        })),
      });
    }

    // Search paragraphs in content
    const paragraphs = splitIntoParagraphs(note.content);
    for (const para of paragraphs) {
      const paraLower = para.toLowerCase();
      const hasAnyKeyword = keywords.some((kw) => paraLower.includes(kw));
      if (!hasAnyKeyword) continue;

      const allRanges: HighlightRange[] = [];
      for (const kw of keywords) {
        const ranges = findHighlightRanges(para, kw);
        allRanges.push(...ranges);
        matchCount += ranges.length;
      }
      allRanges.sort((a, b) => a.start - b.start);
      matchedParagraphs.push({ text: para, highlightRanges: allRanges });
    }

    if (matchedParagraphs.length > 0) {
      results.push({
        noteId: note.id,
        noteTitle: note.title,
        folderId: note.folderId,
        matchedParagraphs,
        matchCount,
      });
    }
  }

  results.sort((a, b) => b.matchCount - a.matchCount);
  return results;
}
