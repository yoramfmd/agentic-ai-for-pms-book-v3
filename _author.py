"""Author presentation shared by the HTML builders. Rendered without JavaScript."""
import json

HOME = "https://yoramfriedman.com/"
PERSON = {
    "@type": "Person", "@id": HOME + "#person",
    "name": "Yoram Friedman", "honorificSuffix": "MD", "url": HOME,
}
AUTHOR = '<a rel="author" href="https://yoramfriedman.com/">Yoram Friedman, MD</a>'
LINKS = """<div class="yf-reading-links">
    <a href="https://yoramfriedman.com/">yoramfriedman.com</a>
    <a href="https://data-decisions-and-clinics.com/">Articles</a>
    <a href="https://agenticaiproductmanagement.com/">Books</a>
    <a href="https://www.linkedin.com/in/yoramf/">LinkedIn</a>
  </div>"""
SIGNATURE = f"""<div class="yf-signature">
  <div class="yf-name">{AUTHOR}</div>
  <div>Physician, product leader and author of the Agentic AI Series</div>
  {LINKS}
</div>"""
META = """<meta name="author" content="Yoram Friedman, MD">
<link rel="stylesheet" href="../assets/author.css">"""


def metadata(kind, title, url, book=None):
    """Pages with an existing Book or Article node already declare their author."""
    data = {"@context": "https://schema.org", "@type": kind,
            "name": title, "url": url, "author": PERSON}
    if book:
        data["isPartOf"] = {"@type": "Book", "@id": book + "#book", "url": book}
    raw = json.dumps(data, ensure_ascii=False).replace("<", r"\u003c")
    return f'{META}\n<script type="application/ld+json">{raw}</script>'
