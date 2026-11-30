#!/usr/bin/env python3
import json
import math
import struct
import sys
from pathlib import Path

stl_path = Path(sys.argv[1])
result_path = Path(sys.argv[2])
native_stl_path = Path(sys.argv[3])
native_result_path = Path(sys.argv[4])
data = stl_path.read_bytes()
native_data = native_stl_path.read_bytes()
result = json.loads(result_path.read_text(encoding="utf-8"))
native = json.loads(native_result_path.read_text(encoding="utf-8"))

if len(data) < 84:
    raise SystemExit("STL is shorter than the 84-byte binary header")
triangle_count = struct.unpack_from("<I", data, 80)[0]
expected_length = 84 + triangle_count * 50
if len(data) != expected_length:
    raise SystemExit(f"Binary STL length mismatch: {len(data)} != {expected_length}")
if triangle_count != int(result["triangles"]):
    raise SystemExit(f"Triangle count mismatch: {triangle_count} != {result['triangles']}")
if len(data) != int(result["stlBytes"]):
    raise SystemExit(f"STL byte count mismatch: {len(data)} != {result['stlBytes']}")

minimum = [math.inf, math.inf, math.inf]
maximum = [-math.inf, -math.inf, -math.inf]
degenerate = 0
surface_area = 0.0
for index in range(triangle_count):
    offset = 84 + index * 50
    values = struct.unpack_from("<12fH", data, offset)
    normal = values[:3]
    vertices = (values[3:6], values[6:9], values[9:12])
    if not all(math.isfinite(value) for value in values[:12]):
        raise SystemExit(f"Non-finite normal/vertex in triangle {index}")
    a, b, c = vertices
    ab = [b[i] - a[i] for i in range(3)]
    ac = [c[i] - a[i] for i in range(3)]
    cross = [ab[1] * ac[2] - ab[2] * ac[1],
             ab[2] * ac[0] - ab[0] * ac[2],
             ab[0] * ac[1] - ab[1] * ac[0]]
    cross_squared = sum(component * component for component in cross)
    if cross_squared <= 1e-20:
        degenerate += 1
    else:
        surface_area += 0.5 * math.sqrt(cross_squared)
    for vertex in vertices:
        for axis in range(3):
            minimum[axis] = min(minimum[axis], vertex[axis])
            maximum[axis] = max(maximum[axis], vertex[axis])

# The browser pipeline converts BLEND metres to millimetres before STLExporter.
# Binary STL is unitless, but these emitted coordinates are already millimetres.
# Do not multiply by 1000 again here.
size_mm = [maximum[i] - minimum[i] for i in range(3)]
expected_size = result["sizeMm"]
bounds_error = max(abs(size_mm[i] - expected_size[i]) for i in range(3))
if len(native_data) < 84:
    raise SystemExit("Native Blender STL is shorter than the 84-byte binary header")
native_triangle_count = struct.unpack_from("<I", native_data, 80)[0]
if len(native_data) != 84 + native_triangle_count * 50:
    raise SystemExit("Native Blender STL length does not match its triangle count")
native_degenerate = 0
native_surface_area = 0.0
for index in range(native_triangle_count):
    offset = 84 + index * 50
    values = struct.unpack_from("<12fH", native_data, offset)
    a, b, c = values[3:6], values[6:9], values[9:12]
    ab = [b[i] - a[i] for i in range(3)]
    ac = [c[i] - a[i] for i in range(3)]
    cross = [ab[1] * ac[2] - ab[2] * ac[1],
             ab[2] * ac[0] - ab[0] * ac[2],
             ab[0] * ac[1] - ab[1] * ac[0]]
    cross_squared = sum(component * component for component in cross)
    if cross_squared <= 1e-20:
        native_degenerate += 1
    else:
        native_surface_area += 0.5 * math.sqrt(cross_squared)
if native_degenerate != int(native["native_stl_degenerate_triangles"]):
    raise SystemExit("Native Blender degeneracy count differs from its diagnostic record")
if native_triangle_count != int(native["native_stl_triangles"]):
    raise SystemExit("Native Blender triangle count differs from its diagnostic record")
# Native Blender STL coordinates are in metres for this scene; browser STL is mm.
native_surface_area_mm2 = native_surface_area * 1_000_000
area_error_percent = abs(surface_area - native_surface_area_mm2) / native_surface_area_mm2 * 100 if native_surface_area_mm2 else math.inf

print(json.dumps({
    "status": "BINARY_STL_VALIDATED",
    "bytes": len(data),
    "triangles": triangle_count,
    "degenerate_triangles": degenerate,
    "size_mm": size_mm,
    "expected_size_mm": expected_size,
    "bounds_error_mm": bounds_error,
    "native_triangles": native_triangle_count,
    "native_degenerate_triangles": native_degenerate,
    "removed_degenerate_triangles": result.get("removedDegenerateTriangles", 0),
    "surface_area_mm2": surface_area,
    "native_surface_area_mm2": native_surface_area_mm2,
    "surface_area_error_percent": area_error_percent,
}))
if degenerate:
    raise SystemExit(f"Binary STL contains {degenerate} degenerate triangles")
if bounds_error > 0.01:
    raise SystemExit(f"STL vertex bounds differ from importer dimensions by {bounds_error:.6f} mm")
if area_error_percent > 0.5:
    raise SystemExit(f"Browser STL surface area differs from native Blender by {area_error_percent:.5f}% (limit 0.5%)")
