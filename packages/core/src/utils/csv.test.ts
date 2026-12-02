import { readCsvRows } from './csv'

describe('readCsvRows', () => {
  it('splits tab-separated text', () => {
    expect(readCsvRows('a\tb\tc\n1\t2\t3')).toEqual([
      { line: 1, cells: ['a', 'b', 'c'] },
      { line: 2, cells: ['1', '2', '3'] },
    ])
  })

  it('splits semicolon-separated text, leaving decimal commas alone', () => {
    expect(readCsvRows('22.11;6,05;0:42:12')).toEqual([
      { line: 1, cells: ['22.11', '6,05', '0:42:12'] },
    ])
  })

  it('splits comma-separated text', () => {
    expect(readCsvRows('a,b,c')).toEqual([{ line: 1, cells: ['a', 'b', 'c'] }])
  })

  it('prefers tab over semicolon over comma', () => {
    expect(readCsvRows('a,1\tb;2')[0].cells).toEqual(['a,1', 'b;2'])
    expect(readCsvRows('a,1;b')[0].cells).toEqual(['a,1', 'b'])
  })

  it('keeps a delimiter that is inside double quotes', () => {
    expect(readCsvRows('22.11,"6,05",run')[0].cells).toEqual(['22.11', '6,05', 'run'])
  })

  it('turns doubled quotes inside a quoted cell into one quote', () => {
    expect(readCsvRows('"say ""hi""",x')[0].cells).toEqual(['say "hi"', 'x'])
  })

  it('trims whitespace around cells', () => {
    expect(readCsvRows('  a  ,  b  ')[0].cells).toEqual(['a', 'b'])
  })

  it('detects the delimiter from the first two lines, so a delimiter-free header is fine', () => {
    expect(readCsvRows('Date Distance Time\n22.11\t5\t0:30:00')[1].cells).toEqual([
      '22.11',
      '5',
      '0:30:00',
    ])
  })

  it('ignores a leading byte-order mark', () => {
    expect(readCsvRows('﻿Date,Distance')[0].cells).toEqual(['Date', 'Distance'])
  })

  it('handles Windows and old-Mac line endings', () => {
    expect(readCsvRows('a,1\r\nb,2\rc,3').map((row) => row.cells[0])).toEqual(['a', 'b', 'c'])
  })

  it('skips blank and delimiter-only lines but keeps original line numbers', () => {
    expect(readCsvRows('a,1\n\n,,\nb,2')).toEqual([
      { line: 1, cells: ['a', '1'] },
      { line: 4, cells: ['b', '2'] },
    ])
  })

  it('returns no rows for empty or whitespace-only text', () => {
    expect(readCsvRows('')).toEqual([])
    expect(readCsvRows('  \n \n')).toEqual([])
  })
})
