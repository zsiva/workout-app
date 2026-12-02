export interface CsvRow {
  // 1-based line number in the original text (blank lines count).
  line: number
  cells: string[]
}

export interface CsvRowError {
  line: number
  message: string
}

const detectDelimiter = (sample: string): string => {
  if (sample.includes('\t')) {
    return '\t'
  }

  if (sample.includes(';')) {
    return ';'
  }

  return ','
}

// Handles double-quoted cells (so "6,05" survives a comma-delimited file).
// Multi-line quoted cells are not supported.
const splitLine = (line: string, delimiter: string): string[] => {
  const cells: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === delimiter && !inQuotes) {
      cells.push(current)
      current = ''
    } else {
      current += char
    }
  }

  cells.push(current)

  return cells.map((cell) => cell.trim())
}

// Reads tab-, semicolon- or comma-separated text into rows of trimmed cells.
// The delimiter is detected from the first two non-blank lines (tab, then
// semicolon, else comma), a leading byte-order mark is ignored, and blank or
// delimiter-only lines are skipped.
export const readCsvRows = (text: string): CsvRow[] => {
  const lines = text.replace(/^﻿/, '').split(/\r\n|\n|\r/)
  const sample = lines
    .filter((line) => line.trim() !== '')
    .slice(0, 2)
    .join('\n')

  if (sample === '') {
    return []
  }

  const delimiter = detectDelimiter(sample)
  const rows: CsvRow[] = []

  lines.forEach((line, index) => {
    const cells = splitLine(line, delimiter)

    if (cells.every((cell) => cell === '')) {
      return
    }

    rows.push({ line: index + 1, cells })
  })

  return rows
}
