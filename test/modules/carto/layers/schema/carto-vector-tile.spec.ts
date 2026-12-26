// deck.gl
// SPDX-License-Identifier: MIT
// Copyright (c) vis.gl contributors

import {test, expect} from 'vitest';
import Pbf from 'pbf';

import CartoVectoTileLoader from '@deck.gl/carto/layers/schema/carto-vector-tile-loader';

// See test/modules/carto/responseToJson for details for creating test data
import binaryVectorTileData from '../../data/binaryTilePolygon.json';
import binaryNoTrianglesTileData from '../../data/binaryTilePolygonNoTri.json';
const BINARY_VECTOR_TILE = new Uint8Array(binaryVectorTileData).buffer;
const BINARY_VECTOR_TILE_NOTRI = new Uint8Array(binaryNoTrianglesTileData).buffer;

test('Parse Carto Vector Tile', async () => {
  const {polygons} = CartoVectoTileLoader.parseSync(BINARY_VECTOR_TILE);
  expect(polygons.positions.value.length, 'Positions correctly decoded').toBe(2 * 151);
  expect(polygons.globalFeatureIds.value.length, 'globalFeatureIds correctly decoded').toBe(151);
  expect(polygons.properties, 'Properties correctly decoded').toEqual([{DO_LABEL: 'Puerto Rico'}]);
  expect(polygons.fields, 'Fields correctly decoded').toEqual([{id: 31}]);
});

test('Carto Vector Tile triangulation', async () => {
  const {polygons} = CartoVectoTileLoader.parseSync(BINARY_VECTOR_TILE_NOTRI);
  expect(polygons.positions.value.length, 'Positions correctly decoded').toBe(2 * 52);
  expect(polygons.globalFeatureIds.value.length, 'globalFeatureIds correctly decoded').toBe(52);
  expect(
    polygons.numericProps.grossFloorAreaM2.value.length,
    'Numeric Properties correctly decoded'
  ).toBe(52);
  expect(polygons.triangles, 'triangles array added').toBeTruthy();
  expect(polygons.triangles.value.length, 'Polygons triangulated correctly').toBe(141);
});

test('CARTO triangulation keeps holes aligned after an empty polygon', () => {
  const first = [0, 0, 1, 0, 0, 1, 0, 0];
  const outer = [2, 0, 6, 0, 6, 4, 2, 4, 2, 0];
  const hole = [3, 1, 3, 3, 5, 3, 5, 1, 3, 1];
  const last = [8, 0, 9, 0, 8, 1, 8, 0];
  const positions = new Pbf();
  positions.writePackedDouble(1, [...first, ...outer, ...hole, ...last]);
  positions.writeVarintField(2, 2);
  const polygons = new Pbf();
  polygons.writeBytesField(1, positions.finish());
  const writeIndices = (tag: number, offsets: number[]) => {
    const indices = new Pbf();
    indices.writePackedVarint(1, offsets);
    indices.writeVarintField(2, 1);
    polygons.writeBytesField(tag, indices.finish());
  };
  writeIndices(2, [0, 4, 4, 14, 18]);
  writeIndices(5, [0, 4, 9, 14, 18]);
  const tile = new Pbf();
  tile.writeBytesField(3, polygons.finish());

  const {triangles} = CartoVectoTileLoader.parseSync(tile.finish().slice().buffer).polygons;
  expect(triangles.value).toHaveLength(30);
  expect(triangles.value.slice(0, 3).sort()).toEqual(new Uint32Array([0, 1, 2]));
  expect(triangles.value.slice(3, -3)).toContain(9);
  expect(triangles.value.slice(-3).sort()).toEqual(new Uint32Array([14, 15, 16]));
});
