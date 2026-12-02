#!/usr/bin/env python3
"""Build Qyaya-Bingo-v1.8-SINGLE.html from hall/ sources."""
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
HALL = os.path.join(ROOT, "hall")


def build():
    with open(os.path.join(HALL, "index.html"), encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(HALL, "css", "app.css"), encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(HALL, "js", "app.js"), encoding="utf-8") as f:
        js = f.read()

    single = html.replace(
        '<link rel="stylesheet" href="css/app.css?v=v1.8">',
        "<style>\n" + css + "\n</style>",
    )
    single = single.replace(
        '<script src="js/app.js?v=v1.8"></script>',
        "<script>\n" + js + "\n</script>",
    )

    out_path = os.path.join(ROOT, "Qyaya-Bingo-v1.8-SINGLE.html")
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(single)

    assert css in single and js in single, "Bundle parity check failed"
    print(f"Built {out_path} ({len(single)} bytes)")


if __name__ == "__main__":
    build()
