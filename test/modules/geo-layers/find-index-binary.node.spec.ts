// deck.gl
// SPDX-License-Identifier: MIT
// Copyright (c) vis.gl contributors

import {convertGeojsonToBinaryFeatureCollection} from '@loaders.gl/core/geoarrow';
import {expect, test} from 'vitest';
import findIndexBinary from '../../../modules/geo-layers/src/mvt-layer/find-index-binary';

test('findIndexBinary returns the first matching vertex in the requested layer', () => {
  /** The first line has three vertices and shares a numeric ID with both roads. */
  const data = convertGeojsonToBinaryFeatureCollection([
    {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [
          [0, 0],
          [1, 1],
          [2, 0]
        ]
      },
      properties: {layerName: 'rail', code: 0}
    },
    {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [
          [3, 0],
          [4, 1]
        ]
      },
      properties: {layerName: 'road', code: 0}
    },
    {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [
          [4, 1],
          [5, 2]
        ]
      },
      properties: {layerName: 'road', code: 0}
    }
  ]);

  expect(findIndexBinary(data, 'code', 0, null)).toBe(0);
  expect(findIndexBinary(data, 'code', 0, 'road')).toBe(1);
  expect(findIndexBinary(data, 'code', '0', 'road')).toBe(-1);
  expect(findIndexBinary(data, 'code', 0, 'water')).toBe(-1);

  if (typeof Float16Array !== 'undefined' && data.lines) {
    data.lines.numericProps.code.value = new Float16Array(7).fill(-2);
    expect(findIndexBinary(data, 'code', -2, 'road')).toBe(1);
  }
});
