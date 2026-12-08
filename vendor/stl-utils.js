(function (global) {
  "use strict";

  function removeDegenerateBinaryStlTriangles(input, thresholdSquared = 1e-20) {
    let buffer;
    if (input instanceof ArrayBuffer) {
      buffer = input;
    } else if (ArrayBuffer.isView(input)) {
      buffer = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
    } else {
      throw new Error("STL cleaner expected a binary ArrayBuffer.");
    }
    const bytes = new Uint8Array(buffer);
    if (bytes.byteLength < 84) throw new Error("Binary STL is shorter than its 84-byte header.");
    const view = new DataView(buffer);
    const triangleCount = view.getUint32(80, true);
    if (bytes.byteLength !== 84 + triangleCount * 50) {
      throw new Error("Binary STL length does not match its triangle count.");
    }
    if (!Number.isFinite(thresholdSquared) || thresholdSquared < 0) {
      throw new Error("STL degeneracy threshold must be a finite non-negative number.");
    }

    const output = new Uint8Array(bytes.byteLength);
    output.set(bytes.subarray(0, 84), 0);
    let kept = 0, removedCount = 0;
    for (let index = 0; index < triangleCount; index++) {
      const offset = 84 + index * 50;
      const ax = view.getFloat32(offset + 12, true), ay = view.getFloat32(offset + 16, true), az = view.getFloat32(offset + 20, true);
      const bx = view.getFloat32(offset + 24, true), by = view.getFloat32(offset + 28, true), bz = view.getFloat32(offset + 32, true);
      const cx = view.getFloat32(offset + 36, true), cy = view.getFloat32(offset + 40, true), cz = view.getFloat32(offset + 44, true);
      if (![ax, ay, az, bx, by, bz, cx, cy, cz].every(Number.isFinite)) {
        throw new Error("Binary STL contains a non-finite vertex coordinate.");
      }
      const abx = bx - ax, aby = by - ay, abz = bz - az;
      const acx = cx - ax, acy = cy - ay, acz = cz - az;
      const crossX = aby * acz - abz * acy;
      const crossY = abz * acx - abx * acz;
      const crossZ = abx * acy - aby * acx;
      const areaVectorSquared = crossX * crossX + crossY * crossY + crossZ * crossZ;
      if (areaVectorSquared <= thresholdSquared) {
        removedCount++;
        continue;
      }
      output.set(bytes.subarray(offset, offset + 50), 84 + kept * 50);
      kept++;
    }
    const result = output.slice(0, 84 + kept * 50);
    new DataView(result.buffer).setUint32(80, kept, true);
    return { buffer: result.buffer, removedCount, triangleCount: kept };
  }

  global.SMA_STL_UTILS = Object.freeze({ removeDegenerateBinaryStlTriangles });
})(window);
