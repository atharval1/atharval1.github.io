from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        for attribute in ("href", "src", "srcset"):
            value = attributes.get(attribute)
            if value:
                values = (
                    (candidate.strip().split()[0] for candidate in value.split(","))
                    if attribute == "srcset"
                    else (value,)
                )
                self.references.extend(
                    (tag, attribute, candidate) for candidate in values if candidate
                )


def validate_file(path):
    parser = LinkParser()
    parser.feed(path.read_text(encoding="utf-8"))

    missing = []
    for tag, attribute, value in parser.references:
        if value.startswith(("http://", "https://", "mailto:", "tel:", "#", "javascript:")):
            continue

        parsed = urlsplit(value)
        if not parsed.path:
            continue

        relative_path = unquote(parsed.path).lstrip("/")
        target = ROOT / relative_path
        if not target.exists():
            missing.append(f"{path.relative_to(ROOT)}: {tag}[{attribute}] -> {value}")

    return missing


def main():
    missing = []
    for html_file in sorted(ROOT.glob("*.html")):
        missing.extend(validate_file(html_file))

    if missing:
        print("Missing local references:")
        print("\n".join(missing))
        raise SystemExit(1)

    print("All local HTML references exist.")


if __name__ == "__main__":
    main()
