// deck.gl
// SPDX-License-Identifier: MIT
// Copyright (c) vis.gl contributors

import {test, expect} from 'vitest';
import {findRowStart, replaceInRange} from '@deck.gl/layers/utils';

test('findRowStart returns the first matching row or the next insertion point', () => {
  const rows = [1, 1, 3, 3, 3, 8];
  const getIndex = (row: number) => row;
  expect(findRowStart([], getIndex, 0)).toBe(0);
  expect(findRowStart(rows, getIndex, 1)).toBe(0);
  expect(findRowStart(rows, getIndex, 2)).toBe(2);
  expect(findRowStart(rows, getIndex, 3)).toBe(2);
  expect(findRowStart(rows, getIndex, 9)).toBe(rows.length);
});

test('replaceInRange finds a late group without scanning every row', () => {
  const data = Array.from({length: 4096}, (_, i) => Math.floor(i / 2));
  let reads = 0;
  const range = replaceInRange({
    data,
    getIndex: row => {
      reads++;
      return row;
    },
    dataRange: {startRow: 2046, endRow: 2047},
    replace: [2046]
  });
  expect(range).toEqual({startRow: 4092, endRow: 4093});
  expect(data.slice(4090)).toEqual([2045, 2045, 2046, 2047, 2047]);
  expect(reads).toBeLessThan(32);
});

test('replaceInRange stops at the end row even when the start is later', () => {
  const data = [0, 1, 2, 3];
  const range = replaceInRange({
    data,
    getIndex: row => row,
    dataRange: {startRow: 3, endRow: 1},
    replace: [88]
  });
  expect(range).toEqual({startRow: 4, endRow: 5});
  expect(data).toEqual([0, 1, 2, 3, 88, 1, 2, 3]);
});
