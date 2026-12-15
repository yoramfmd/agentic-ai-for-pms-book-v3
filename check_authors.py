"""Check the author links and structured data of the pages in sitemap.xml."""
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
HOME = "https://yoramfriedman.com/"


def pages(sitemap):
    for loc in ET.fromstring(sitemap).findall('./*/{*}loc'):
        url = loc.text
        path = urlsplit(url).path
        file = ROOT / path.lstrip("/")
        yield url, file / "index.html" if path.endswith("/") else file


def check(url, source):
    errors = []
    body = source.partition("<body")[2]
    for label, fragment in (
        ("name link", f'<a rel="author" href="{HOME}">Yoram Friedman, MD</a>'),
        ("website link", f'href="{HOME}">yoramfriedman.com</a>'),
        ("LinkedIn", 'href="https://www.linkedin.com/in/yoramf/"'),
    ):
        if fragment not in body:
            errors.append(label)
    if '<meta name="author" content="Yoram Friedman, MD">' not in source:
        errors.append("author meta")
    if source.count("</body>") != 1 or source.count("</html>") != 1:
        errors.append("document ending")
    if f'<link rel="canonical" href="{url}">' not in source:
        errors.append("canonical URL")
    nodes = []
    for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', source, re.S):
        data = json.loads(raw)
        nodes.extend(data.get("@graph", [data]))
    authors = [n["author"] for n in nodes if "author" in n]
    people = authors + [n for n in nodes if n.get("@type") == "Person"]
    if not authors or not any(
        a.get("@type") == "Person" and a.get("@id") == HOME + "#person"
        and a.get("url") == HOME and a.get("name") in ("Yoram Friedman", "Yoram Friedman, MD")
        for a in people
    ) or not any(a.get("@id") == HOME + "#person" for a in authors):
        errors.append("structured author")
    for node in nodes:
        if node.get("@type") in ("Chapter", "TechArticle") and node.get("url") != url:
            errors.append("structured page URL")
    return errors


if __name__ == "__main__":
    entries = list(pages((ROOT / "sitemap.xml").read_bytes()))
    failures = 0
    for url, path in entries:
        errors = check(url, path.read_text(encoding="utf-8"))
        if errors:
            print(url, ", ".join(errors))
            failures += 1
    print(f"{len(entries) - failures}/{len(entries)} pages passed the author checks.")
    raise SystemExit(int(bool(failures) or not entries))
