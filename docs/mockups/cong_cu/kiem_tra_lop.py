"""Lint a .dc.html mockup: unknown CSS classes, sc-for/sc-if inside tables, unbalanced tags.

Usage: python -I check_dc.py <styles.css> <file.dc.html> [more files...]
"""
import re
import sys
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse"}
TABLE_TAGS = {"table", "thead", "tbody", "tfoot", "tr"}


def css_classes(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return set(re.findall(r"\.([a-zA-Z_][a-zA-Z0-9_-]*)", re.sub(r"url\([^)]*\)", "", text)))


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.used, self.errors, self.styles, self._in_style = [], set(), [], [], False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("sc-for", "sc-if") and any(t in TABLE_TAGS for t in self.stack):
            self.errors.append(f"line {self.getpos()[0]}: <{tag}> inside table structure")
        cls = a.get("class") or ""
        for c in cls.split():
            if "{{" not in c and "}}" not in c:
                self.used.add(c)
        if tag == "style":
            self._in_style = True
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        for c in (a.get("class") or "").split():
            if "{{" not in c:
                self.used.add(c)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if tag == "style":
            self._in_style = False
        if not self.stack:
            self.errors.append(f"line {self.getpos()[0]}: stray </{tag}>")
            return
        if self.stack[-1] == tag:
            self.stack.pop()
            return
        if tag in self.stack:
            while self.stack and self.stack[-1] != tag:
                self.errors.append(f"line {self.getpos()[0]}: <{self.stack.pop()}> not closed before </{tag}>")
            self.stack.pop()
        else:
            self.errors.append(f"line {self.getpos()[0]}: stray </{tag}>")

    def handle_data(self, data):
        if self._in_style:
            self.styles.append(data)


def script_classes(src):
    """Class names that appear in quoted strings assigned as cls/chip in the script block."""
    out = set()
    for m in re.finditer(r"(?:cls|chip|cl|className)\s*[:=]\s*(['\"`])(.*?)\1", src):
        for c in m.group(2).split():
            if re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_-]*", c):
                out.add(c)
    for m in re.finditer(r"'(chip chip-[a-z]+|chk-[a-z]+|btn[a-z -]*)'", src):
        out.update(m.group(1).split())
    return out


def main():
    known = css_classes(open(sys.argv[1], encoding="utf-8").read())
    bad = 0
    for path in sys.argv[2:]:
        text = open(path, encoding="utf-8").read()
        m = re.search(r"<script type=\"text/x-dc\"[^>]*>(.*?)</script>", text, flags=re.S)
        script = m.group(1) if m else ""
        html = text.replace(script, "") if script else text
        p = P()
        p.feed(html)
        local = css_classes("\n".join(p.styles))
        used = p.used | script_classes(script)
        unknown = sorted(c for c in used if c not in known and c not in local)
        print(f"== {path}")
        if unknown:
            print("  unknown classes:", " ".join(unknown))
        for e in p.errors[:20]:
            print("  " + e)
        if p.stack:
            print("  unclosed at end:", p.stack[-6:])
        if not unknown and not p.errors and not p.stack:
            print("  ok")
        else:
            bad += 1
    sys.exit(1 if bad else 0)


main()
