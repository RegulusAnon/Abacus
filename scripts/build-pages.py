#!/usr/bin/env python3
"""Copy the web app to the Tauri frontend and build the GitHub Pages site.

`calculator-pro/` is the only source of the app. Run this after changing it or a README.
"""

from __future__ import annotations

import html
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
READMES = DOCS / "readmes"
TAURI = ROOT / "calculator-tauri" / "frontend"
VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()

APP_FILES = [
    "index.html",
    "styles.css",
    "app.js",
    "engine.js",
    "programmer.js",
    "calculator.js",
    "modules.js",
    "conversions.js",
    "i18n.js",
    "favicon.svg",
]

LANGUAGES = [
    {
        "code": "en",
        "file": "README.md",
        "page": "en.html",
        "lang": "en",
        "name": "English",
        "short": "EN",
        "description": "Abacus documentation in English.",
        "nav": "Readmes",
        "app": "Open Abacus",
    },
    {
        "code": "pt-BR",
        "file": "README.pt-BR.md",
        "page": "pt-br.html",
        "lang": "pt-BR",
        "name": "Português (Brasil)",
        "short": "PT",
        "description": "Documentação do Abacus em português do Brasil.",
        "nav": "Readmes",
        "app": "Abrir Abacus",
    },
    {
        "code": "es",
        "file": "README.es.md",
        "page": "es.html",
        "lang": "es",
        "name": "Español",
        "short": "ES",
        "description": "Documentación de Abacus en español.",
        "nav": "Readmes",
        "app": "Abrir Abacus",
    },
    {
        "code": "fr",
        "file": "README.fr.md",
        "page": "fr.html",
        "lang": "fr",
        "name": "Français",
        "short": "FR",
        "description": "Documentation d'Abacus en français.",
        "nav": "Readmes",
        "app": "Ouvrir Abacus",
    },
    {
        "code": "ru",
        "file": "README.ru.md",
        "page": "ru.html",
        "lang": "ru",
        "name": "Русский",
        "short": "RU",
        "description": "Документация Abacus на русском.",
        "nav": "Readmes",
        "app": "Открыть Abacus",
    },
]


def escape(text: str) -> str:
    return html.escape(text, quote=True)


def inline(text: str) -> str:
    """Convert the small Markdown inline subset used by the READMEs."""
    text = escape(text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", text)
    return text


def markdown_to_html(markdown: str) -> str:
    lines = markdown.splitlines()
    output: list[str] = []
    paragraph: list[str] = []
    in_code = False
    code_lines: list[str] = []

    def flush_paragraph() -> None:
        if paragraph:
            text = " ".join(line.strip() for line in paragraph if line.strip())
            output.append(f"<p>{inline(text)}</p>")
            paragraph.clear()

    index = 0
    while index < len(lines):
        line = lines[index]

        if line.lstrip().startswith("```"):
            if in_code:
                output.append("<pre><code>" + escape("\n".join(code_lines)) + "</code></pre>")
                code_lines = []
                in_code = False
            else:
                in_code = True
                code_lines = []
            index += 1
            continue

        if in_code:
            code_lines.append(line)
            index += 1
            continue

        if not line.strip():
            flush_paragraph()
            index += 1
            continue

        heading = re.match(r"(#{1,6})\s+(.*)", line)
        if heading:
            flush_paragraph()
            level = len(heading.group(1))
            output.append(f"<h{level}>{inline(heading.group(2).strip())}</h{level}>")
            index += 1
            continue

        if line.strip() == "---":
            flush_paragraph()
            output.append("<hr>")
            index += 1
            continue

        bullets = re.match(r"^[-]\s+(.*)", line)
        if bullets:
            flush_paragraph()
            items = []
            while index < len(lines):
                match = re.match(r"^[-]\s+(.*)", lines[index])
                if not match:
                    break
                item = match.group(1).strip()
                index += 1
                while index < len(lines):
                    following = lines[index]
                    if following.startswith((" ", "\t")) and following.strip():
                        item += " " + following.strip()
                        index += 1
                    else:
                        break
                items.append(inline(item))
            output.append("<ul>" + "".join(f"<li>{item}</li>" for item in items) + "</ul>")
            continue

        numbered = re.match(r"^\d+\.\s+(.*)", line)
        if numbered:
            flush_paragraph()
            items = []
            while index < len(lines):
                match = re.match(r"^\d+\.\s+(.*)", lines[index])
                if not match:
                    break
                item = match.group(1).strip()
                index += 1
                while index < len(lines):
                    following = lines[index]
                    if following.startswith((" ", "\t")) and following.strip():
                        item += " " + following.strip()
                        index += 1
                    else:
                        break
                items.append(inline(item))
            output.append("<ol>" + "".join(f"<li>{item}</li>" for item in items) + "</ol>")
            continue

        paragraph.append(line)
        index += 1

    flush_paragraph()
    return "\n".join(output)


def page(
    *,
    lang: str,
    title: str,
    heading: str,
    lead: str,
    body: str,
    app_label: str,
    is_hub: bool = False,
) -> str:
    nav_links = "".join(
        f'<a href="{item["page"]}">{item["short"]}</a>' for item in LANGUAGES
    )
    app_link = f'<a href="../index.html">{html.escape(app_label)}</a>'
    hub_link = "" if is_hub else '<a href="index.html">Readmes</a>'
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0f14">
  <title>{html.escape(title)} — Abacus Readmes</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="topbar">
    <a class="brand" href="../index.html">Abacus</a>
    <nav aria-label="Readmes">
      {hub_link}
      {app_link}
    </nav>
  </header>
  <main>
    <p class="kicker">Abacus {VERSION} · Readmes</p>
    <h1>{html.escape(heading)}</h1>
    <p class="lead">{html.escape(lead)}</p>
    <article class="readme">
{body}
    </article>
  </main>
  <footer class="footer">
    <span>Powered by Pantheon Corp</span>
    <nav aria-label="Languages">
      {hub_link}
      {nav_links}
      {app_link}
    </nav>
  </footer>
</body>
</html>
"""


def readme_page(language: dict) -> str:
    source = (ROOT / language["file"]).read_text(encoding="utf-8")
    content = markdown_to_html(source)
    return page(
        lang=language["lang"],
        title=language["name"],
        heading=language["name"],
        lead=language["description"],
        body=content,
        app_label=language["app"],
    )


def hub_page() -> str:
    items = "".join(
        f'<li><a href="{item["page"]}"><strong>{html.escape(item["name"])}</strong>'
        f'<span>{html.escape(item["file"])}</span></a></li>'
        for item in LANGUAGES
    )
    body = f"""<ul class="language-list">
{items}
</ul>
<p class="note">The Markdown sources are also in the repository:
<a href="https://github.com/RegulusAnon/Abacus/tree/main">repository</a>.
This site is the web app; the Windows builds are on the
<a href="https://github.com/RegulusAnon/Abacus/releases/latest">releases page</a>.</p>"""
    return page(
        lang="pt-BR",
        title="Readmes",
        heading="Readmes",
        lead="Escolha o idioma para ler a documentação do Abacus.",
        body=body,
        app_label="Abrir Abacus",
        is_hub=True,
    )


def build() -> None:
    DOCS.mkdir(parents=True, exist_ok=True)
    READMES.mkdir(parents=True, exist_ok=True)

    for name in APP_FILES:
        shutil.copyfile(ROOT / "calculator-pro" / name, TAURI / name)
        if name == "index.html":
            continue
        shutil.copyfile(ROOT / "calculator-pro" / name, DOCS / name)

    index = (ROOT / "calculator-pro" / "index.html").read_text(encoding="utf-8")
    if 'href="pages.css"' not in index:
        index = index.replace(
            '<link rel="stylesheet" href="styles.css">',
            '<link rel="stylesheet" href="styles.css">\n  <link rel="stylesheet" href="pages.css">',
        )
    footer_version = f'<span class="footer__version" id="footerVersion">Abacus {VERSION}</span>'
    link = '<a class="footer__readmes" href="readmes/index.html">Readmes</a>'
    if footer_version not in index:
        raise SystemExit("index.html does not show the version in VERSION")
    if link not in index:
        index = index.replace(footer_version, f"{link}\n      {footer_version}")
    (DOCS / "index.html").write_text(index, encoding="utf-8", newline="\n")

    (DOCS / "pages.css").write_text(
        """
.footer {
  flex-wrap: wrap;
}
.footer__readmes {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}
@media (max-width: 420px) {
  .footer > span:first-child {
    display: none;
  }
  .footer__readmes {
    order: 3;
  }
}
""".strip()
        + "\n",
        encoding="utf-8",
    )

    (DOCS / ".nojekyll").write_text("", encoding="utf-8")

    (READMES / "style.css").write_text(
        """
:root {
  --bg: #0b0f14;
  --panel: #111820;
  --panel-2: #0e141b;
  --text: #e8eef5;
  --muted: #a0adbb;
  --border: #263241;
  --accent: #f0b45a;
  --accent-2: #40e1ca;
  --code: #090d12;
}
@media (prefers-color-scheme: light) {
  :root {
    --bg: #f4f1ea;
    --panel: #fffdf8;
    --panel-2: #ece7dc;
    --text: #17202a;
    --muted: #52606d;
    --border: #cfc7b8;
    --accent: #9a5b00;
    --accent-2: #0b7f78;
    --code: #f0ece3;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font: 16px/1.65 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
a { color: var(--accent-2); }
a:hover { color: var(--accent); }
.topbar, main, .footer {
  width: min(880px, calc(100% - 32px));
  margin-inline: auto;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 0 14px;
  border-bottom: 1px solid var(--border);
}
.brand {
  color: var(--text);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  text-transform: uppercase;
}
.topbar nav, .footer nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
}
.topbar nav a, .footer nav a {
  color: var(--muted);
  text-decoration: none;
}
.topbar nav a:hover, .footer nav a:hover { color: var(--accent); }
main { padding: 34px 0 54px; }
.kicker {
  margin: 0 0 8px;
  color: var(--accent);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
h1 {
  margin: 0 0 10px;
  font-size: clamp(30px, 5vw, 48px);
  line-height: 1.05;
  letter-spacing: -0.02em;
}
.lead {
  max-width: 70ch;
  margin: 0 0 28px;
  color: var(--muted);
  font-size: 18px;
}
.readme {
  padding: 30px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 4px;
}
.readme > *:first-child { margin-top: 0; }
.readme > *:last-child { margin-bottom: 0; }
.readme h1 {
  margin-top: 0;
  font-size: clamp(28px, 4vw, 40px);
}
.readme h2 {
  margin-top: 34px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  font-size: 24px;
}
.readme h3 { margin-top: 24px; font-size: 19px; }
.readme p, .readme li { max-width: 78ch; overflow-wrap: anywhere; }
.readme a { overflow-wrap: anywhere; }
.readme ul, .readme ol { padding-left: 1.35rem; }
.readme li + li { margin-top: 0.35rem; }
.readme code {
  padding: 0.12em 0.35em;
  background: var(--code);
  border: 1px solid var(--border);
  border-radius: 3px;
  font-size: 0.92em;
}
.readme pre {
  overflow: auto;
  padding: 18px;
  background: var(--code);
  border: 1px solid var(--border);
  border-radius: 4px;
}
.readme pre code {
  padding: 0;
  background: transparent;
  border: 0;
}
.readme blockquote {
  margin: 24px 0;
  padding-left: 16px;
  border-left: 3px solid var(--accent);
  color: var(--muted);
}
.readme hr {
  border: 0;
  border-top: 1px solid var(--border);
  margin: 32px 0;
}
.language-list {
  display: grid;
  gap: 12px;
  padding: 0;
  margin: 0 0 24px;
  list-style: none;
}
.language-list li a {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 20px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text);
  text-decoration: none;
}
.language-list li a:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.language-list strong { font-size: 18px; }
.language-list span {
  color: var(--muted);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 12px;
}
.note {
  max-width: 78ch;
  color: var(--muted);
}
.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 0 34px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 12px;
}
@media (max-width: 560px) {
  .topbar, main, .footer { width: min(880px, calc(100% - 24px)); }
  .readme { padding: 20px 16px; }
  .language-list li a { align-items: flex-start; flex-direction: column; gap: 4px; }
}
""".strip()
        + "\n",
        encoding="utf-8",
    )

    (READMES / "index.html").write_text(hub_page(), encoding="utf-8")
    for language in LANGUAGES:
        (READMES / language["page"]).write_text(readme_page(language), encoding="utf-8")

    print(f"built {DOCS / 'index.html'}")
    print(f"built {len(LANGUAGES)} README pages in {READMES}")


if __name__ == "__main__":
    build()