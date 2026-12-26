// deck.gl
// SPDX-License-Identifier: MIT
// Copyright (c) vis.gl contributors

type CRSUnits = {
  coordinateFrame: string;
  xUnit: {metersPerUnit?: number};
  yUnit: {metersPerUnit?: number};
  zUnit: {metersPerUnit?: number};
};

/** Return the per-axis scale needed to measure projected coordinates in meters. */
export function getMetersPerUnit(
  crs: CRSUnits | null | undefined
): [number, number, number] | null {
  if (!crs || (crs.coordinateFrame !== 'projected' && crs.coordinateFrame !== 'geocentric')) {
    return null;
  }
  const x = crs.xUnit.metersPerUnit;
  const y = crs.yUnit.metersPerUnit;
  const z = crs.zUnit.metersPerUnit;
  if (
    typeof x !== 'number' ||
    !Number.isFinite(x) ||
    x <= 0 ||
    typeof y !== 'number' ||
    !Number.isFinite(y) ||
    y <= 0 ||
    typeof z !== 'number' ||
    !Number.isFinite(z) ||
    z <= 0
  ) {
    return null;
  }
  return [x, y, z];
}

/** Find the first entry with source index >= row in sorted data, or data.length. */
export function findRowStart<T>(data: T[], getIndex: (d: T) => number, row: number): number {
  if (!data.length || getIndex(data[0]) >= row) {
    return 0;
  }
  let low = 1;
  let high = data.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (getIndex(data[mid]) >= row) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}

/** Replace a range in sorted data in place and return the bounds of the inserted items. */
export function replaceInRange({
  data,
  getIndex,
  dataRange,
  replace
}: {
  data: any[];
  getIndex: (d: any) => number;
  dataRange: {startRow?: number; endRow?: number};
  replace: any[];
}): {startRow: Number; endRow: number} {
  const {startRow = 0, endRow = Infinity} = dataRange;
  const start = findRowStart(data, getIndex, startRow);
  const replaceEnd = findRowStart(data, getIndex, endRow);
  // The original scan stopped at the end even if it had not reached the start.
  const replaceStart = start > replaceEnd ? data.length : start;
  let index = replaceStart;
  const dataLengthChanged = replaceEnd - replaceStart !== replace.length;
  // Save the items after replaceEnd before we overwrite data
  const endChunk = dataLengthChanged ? data.slice(replaceEnd) : undefined;
  // Insert new items
  for (let i = 0; i < replace.length; i++) {
    data[index++] = replace[i];
  }
  if (endChunk) {
    // Append items after replaceEnd
    for (let i = 0; i < endChunk.length; i++) {
      data[index++] = endChunk[i];
    }
    // Trim additional items
    data.length = index;
  }

  return {
    startRow: replaceStart,
    endRow: replaceStart + replace.length
  };
}
