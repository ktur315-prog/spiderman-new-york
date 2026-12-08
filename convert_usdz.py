#!/usr/bin/env python3
"""USDZ conversion helper.

Requires Blender installed and available as `blender` on PATH. USD import support
varies by Blender build; inspect the imported materials and textures after export.
This script intentionally does not overwrite the source USDZ.
"""
import argparse, subprocess
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument("input", type=Path)
p.add_argument("output", type=Path)
a=p.parse_args()
if not a.input.exists(): raise SystemExit(f"Missing input: {a.input}")
script = r"""
import bpy, sys
args=sys.argv[sys.argv.index('--')+1:]
src, dst=args
bpy.ops.wm.usd_import(filepath=src)
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_materials='EXPORT', export_animations=True)
"""
subprocess.run(["blender","--background","--python-expr",script,"--",str(a.input.resolve()),str(a.output.resolve())],check=True)
