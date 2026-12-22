#!/usr/bin/env python3
"""Build a Plasma/Wallpaper KPackage with metadata.json at the archive root."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
src = root / "pl.local.czteryporyroku"
metadata = json.loads((src / "metadata.json").read_text(encoding="utf-8"))
plugin = metadata["KPlugin"]
if metadata["KPackageStructure"] != "Plasma/Wallpaper" or plugin["Id"] != src.name:
    raise ValueError("Unexpected plugin metadata")
output = root / "outputs" / ("fireplace-four-seasons-" + plugin["Version"] + ".zip")
output.parent.mkdir(exist_ok=True)
paths = [src / "metadata.json", *sorted((src / "contents").rglob("*"))]
with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
    for path in paths:
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink {path}")
        if path.is_file() and not path.name.startswith(".") and not path.name.endswith("~"):
            archive.write(path, path.relative_to(src))
with ZipFile(output) as archive:
    bad = archive.testzip()
    if bad:
        raise ValueError(f"Corrupt entry {bad}")
    for required in ("metadata.json", "contents/ui/main.qml", "contents/ui/I18n.js",
                     "contents/config/main.xml", "contents/media/standard.webm"):
        archive.getinfo(required)
print(output)
