"""Build the Pages sitemap after both route generators have finished."""
import json
import re
from datetime import date
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://wardevops.github.io/"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


def main():
    maps = json.loads((ROOT / "assets/data/map-catalog.json").read_text(encoding="utf-8"))["maps"]
    posts = json.loads((ROOT / "blog/posts.json").read_text(encoding="utf-8"))
    routes = [("", None), ("tier-list/", None), ("brc/", None), ("privacy/", None)]
    routes.extend((f"maps/{item['slug']}/", item.get("updated")) for item in maps)
    routes.append(("blog/", None))
    routes.extend((url.removeprefix("/"), None) for url in sorted(post["url"] for post in posts))

    root = ET.Element("urlset", xmlns=NS)
    seen = set()
    for route, updated in routes:
        if route in seen or not re.fullmatch(r"(?:[a-z0-9-]+/)*", route):
            raise ValueError(f"Duplicate or invalid route: {route}")
        seen.add(route)
        if not (ROOT / route / "index.html").is_file():
            raise FileNotFoundError(f"Missing sitemap target: {SITE}{route}")
        entry = ET.SubElement(root, "url")
        ET.SubElement(entry, "loc").text = SITE + route
        if updated:
            ET.SubElement(entry, "lastmod").text = date.fromisoformat(updated).isoformat()

    ET.indent(root)
    xml = ET.tostring(root, encoding="utf-8", xml_declaration=True) + b"\n"
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8").splitlines()
    if f"Sitemap: {SITE}sitemap.xml" not in robots:
        raise ValueError("robots.txt must advertise sitemap.xml")
    # Keep previously submitted URLs working without advertising duplicate feeds.
    for filename in ("sitemap.xml", "sitemap-v2.xml", "sitemap-v3.xml"):
        (ROOT / filename).write_bytes(xml)
    print(f"Generated sitemap.xml with {len(seen)} URLs")


if __name__ == "__main__":
    main()
