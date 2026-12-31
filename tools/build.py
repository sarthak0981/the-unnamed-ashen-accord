"""Assemble the static game with the Python standard library."""
import argparse
import base64
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
OUTPUT = ROOT / "index.html"
MARKER = re.compile(rb"@@([a-z]+(?:\.js|\.css)?)@@")


def inline(match):
    name = match[1].decode("ascii")
    if name == "logo":
        return base64.b64encode((ROOT / "assets" / "logo_white.webp").read_bytes())
    return (SRC / name).read_bytes()


def assemble():
    template = (SRC / "index.html.in").read_bytes()
    # Classic scripts share a scope. Retain their boundaries and load order.
    result = MARKER.sub(inline, template)
    if b"@@" in result:
        raise SystemExit("Unresolved template marker in game")
    return result


def check_files():
    mixer = (SRC / "mixer.js").read_text(encoding="utf-8")
    library = re.search(r"\bconst\s+musicLibrary\s*=\s*", mixer)
    if not library:
        raise SystemExit("Music manifest missing in src/mixer.js")
    cues, _ = json.JSONDecoder().raw_decode(mixer[library.end():])
    files = [ROOT / "audio" / (cue + ".mp3") for cue in cues]
    for path in files + [ROOT / "CREDITS.txt"]:
        if not path.is_file() or not path.stat().st_size:
            raise SystemExit(f"Missing or empty release file: {path.relative_to(ROOT)}")
    return len(cues)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true",
                        help="check assets and compare the release without writing")
    args = parser.parse_args()
    count = check_files()
    game = assemble()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != game:
            raise SystemExit("index.html is out of date. Run python3 tools/build.py")
        print(f"index.html matches source. Found {count} music cues and CREDITS.txt.")
    else:
        OUTPUT.write_bytes(game)
        print(f"Built index.html ({len(game):,} bytes), using {count} music cues.")


if __name__ == "__main__":
    main()
