import * as FileSystem from 'expo-file-system/legacy';
import Papa from 'papaparse';

export type SupportedFileType = 'txt' | 'md' | 'csv' | 'pdf' | 'docx' | 'xlsx' | 'rtf' | 'unknown';

export function getFileType(filename: string): SupportedFileType {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'txt': return 'txt';
    case 'md': return 'md';
    case 'csv': return 'csv';
    case 'pdf': return 'pdf';
    case 'docx': return 'docx';
    case 'xlsx': return 'xlsx';
    case 'rtf': return 'rtf';
    default: return 'unknown';
  }
}

async function parseTextFile(uri: string): Promise<string> {
  return await FileSystem.readAsStringAsync(uri);
}

async function parseCsvFile(uri: string): Promise<string> {
  const content = await FileSystem.readAsStringAsync(uri);
  const result = Papa.parse(content, { header: true });
  if (result.data.length === 0) return content;

  return result.data
    .map((row: any) => {
      return Object.entries(row)
        .map(([key, val]) => `${key}: ${val}`)
        .join(' | ');
    })
    .join('\n');
}

function stripRtf(rtf: string): string {
  // Remove RTF control words and groups
  let text = rtf;
  text = text.replace(/\{\\[^{}]*\}/g, '');
  text = text.replace(/\\[a-z]+\d*\s?/gi, '');
  text = text.replace(/[{}]/g, '');
  text = text.replace(/\\\\/g, '\\');
  text = text.replace(/\\\'[0-9a-f]{2}/gi, '');
  return text.trim();
}

async function parseRtfFile(uri: string): Promise<string> {
  const content = await FileSystem.readAsStringAsync(uri);
  return stripRtf(content);
}

export async function parseFile(uri: string, filename: string): Promise<string> {
  const fileType = getFileType(filename);

  switch (fileType) {
    case 'txt':
    case 'md':
      return parseTextFile(uri);

    case 'csv':
      return parseCsvFile(uri);

    case 'rtf':
      return parseRtfFile(uri);

    case 'docx': {
      // mammoth works with ArrayBuffer
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      const mammoth = require('mammoth');
      const buffer = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer;
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      return result.value;
    }

    case 'xlsx': {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      const XLSX = require('xlsx');
      const workbook = XLSX.read(base64, { type: 'base64' });
      const sheets: string[] = [];
      for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(sheet);
        sheets.push(`--- ${sheetName} ---\n${csv}`);
      }
      return sheets.join('\n\n');
    }

    case 'pdf':
      // PDF parsing in React Native is limited
      // We'll read as text and hope for the best, or show a message
      try {
        return await FileSystem.readAsStringAsync(uri);
      } catch {
        return '[PDF content could not be extracted. Please copy and paste the text manually.]';
      }

    default:
      try {
        return await FileSystem.readAsStringAsync(uri);
      } catch {
        throw new Error(`Unsupported file type: ${filename}`);
      }
  }
}
