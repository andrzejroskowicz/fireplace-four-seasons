#!/usr/bin/env python3
"""Build a Plasma/Wallpaper ZIP that also supports drag-and-drop installation."""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
src = root / "fireplace-four-seasons"
metadata = json.loads((src / "metadata.json").read_text(encoding="utf-8"))
plugin = metadata["KPlugin"]
if metadata["KPackageStructure"] != "Plasma/Wallpaper" or plugin["Id"] != src.name:
    raise ValueError("Unexpected plugin metadata")
output = root / "outputs" / f"{src.name}-{plugin['Version']}.zip"
output.parent.mkdir(exist_ok=True)
paths = [src / "metadata.json", *sorted((src / "contents").rglob("*"))]

# Keep one top-level directory for both Ark and KPackage. The media is
# already compressed. Fixed ZIP headers and stored entries make the archive
# byte-identical across checkouts, regardless of timestamp or zlib version.
with ZipFile(output, "w") as archive:
    for path in paths:
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink {path}")
        if path.is_file() and not path.name.startswith(".") and not path.name.endswith("~"):
            entry = ZipInfo(path.relative_to(root).as_posix())
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, path.read_bytes())

with ZipFile(output) as archive:
    bad = archive.testzip()
    if bad:
        raise ValueError(f"Corrupt entry {bad}")
    if {name.split("/")[0] for name in archive.namelist()} != {src.name}:
        raise ValueError("Expected one top-level plugin directory")
    for required in ("metadata.json", "contents/ui/main.qml", "contents/ui/I18n.js",
                     "contents/config/main.xml", "contents/media/standard.webm"):
        archive.getinfo(f"{src.name}/{required}")
print(output)
