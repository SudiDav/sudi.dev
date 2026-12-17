"""Sample the two coloured paths in the site header for Blender's 3D S.

Run python3 tools/blender/trace_logo.py before rebuilding the cosmos when
the artwork changes. The group translation places the mark beside the text,
so only the local path coordinates belong in the sculpture.
"""
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'public/images/sudi-logo-on-navy.svg'
TARGET = Path(__file__).with_name('logo-mark.json')
# Keep the original model's canvas so the pivot and "I am" anchor do not move.
CANVAS = [303, 282]


def cubic(start, handle_a, handle_b, end):
    """Sample long arcs more densely, preserving the end of every segment."""
    length = math.dist(start, handle_a) + math.dist(handle_a, handle_b) + math.dist(handle_b, end)
    steps = max(3, math.ceil(length / 5))
    for step in range(1, steps + 1):
        t = step / steps
        u = 1 - t
        yield [round(u**3 * a + 3*u*u*t * b + 3*u*t*t * c + t**3 * d, 5)
               for a, b, c, d in zip(start, handle_a, handle_b, end)]


def outline(path):
    """The header artwork uses absolute M, L, C and Z commands."""
    tokens = iter(path.split())
    points = []
    for token in tokens:
        if token == 'Z':
            return points[:-1] if points[-1] == points[0] else points
        if token[0] not in ('M', 'L', 'C'):
            raise ValueError(f'Unsupported logo path command: {token}')
        point = [float(token[1:]), float(next(tokens))]
        if token[0] == 'C':
            handle_b = [float(next(tokens)), float(next(tokens))]
            end = [float(next(tokens)), float(next(tokens))]
            points.extend(cubic(points[-1], point, handle_b, end))
        else:
            points.append(point)
    raise ValueError('Expected a closed logo outline')


def main():
    top, bottom = ET.parse(SOURCE).findall('./{*}g/{*}path')
    mark = {
        'source': SOURCE.relative_to(ROOT).as_posix(),
        'size': CANVAS,
        'colours': [top.attrib['fill'], bottom.attrib['fill']],
        'parts': [outline(path.attrib['d']) for path in (top, bottom)],
    }
    TARGET.write_text(json.dumps(mark) + '\n')


if __name__ == '__main__':
    main()
