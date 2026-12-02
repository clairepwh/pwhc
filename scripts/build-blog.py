"""Render the public HackMD profile into a static copy of blog.html."""
from datetime import datetime, timezone
from html import escape
import json
from pathlib import Path
import sys
import re
from concurrent.futures import ThreadPoolExecutor
from markdown_it import MarkdownIt
from mdit_py_plugins.container import container_plugin
from urllib.parse import quote, urljoin
from urllib.request import urlopen
from zoneinfo import ZoneInfo

profile = "https://hackmd.io/@pwhc"
with urlopen("https://hackmd.io/api/@pwhc/overview", timeout=30) as response:
    notes = json.load(response)["notes"]

if not isinstance(notes, list):
    raise ValueError("Unexpected profile format")

blog_path = Path(sys.argv[1])
index_path = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("index.html")
post_template = Path("post-template.html").read_text()


def inline_spoiler(state, silent):
    if not state.src.startswith("||", state.pos):
        return False
    start = state.pos + 2
    end = state.src.find("||", start, state.posMax)
    if end <= start:
        return False
    if not silent:
        state.push("mask_open", "span", 1).attrSet("class", "inline-spoiler")
        button = state.push("button_open", "button", 1)
        button.attrs = {"type": "button", "aria-expanded": "false", "aria-label": "顯示隱藏文字"}
        state.push("text", "", 0).content = "•••"
        state.push("button_close", "button", -1)
        state.push("span_open", "span", 1).attrSet("hidden", "")
        state.md.inline.parse(state.src[start:end], state.md, state.env, state.tokens)
        state.push("span_close", "span", -1)
        state.push("mask_close", "span", -1)
    state.pos = end + 2
    return True


def article(note):
    published = note["publishedAt"]
    if isinstance(published, (int, float)):
        date = datetime.fromtimestamp(published / 1000, timezone.utc)
    else:
        date = datetime.fromisoformat(published.replace("Z", "+00:00"))
    day = date.astimezone(ZoneInfo("Asia/Taipei")).date().isoformat()
    slug = quote(note.get("permalink") or note["shortId"], safe="")
    url = f"{profile}/{slug}"
    with urlopen(url + "/download", timeout=40) as response:
        if response.headers.get_content_type() == "text/html":
            raise ValueError(f"Expected Markdown from {url}")
        source = response.read().decode("utf-8-sig")
    source = re.sub(r"\A---\r?\n.*?\r?\n---(?:\r?\n|$)", "", source, count=1, flags=re.S)
    parser = MarkdownIt("commonmark", {"html": False, "breaks": True, "linkify": True})
    parser.enable(["table", "strikethrough", "linkify"])
    def render_spoiler(renderer, tokens, idx, options, env):
        token = tokens[idx]
        if token.nesting < 0:
            return "</details>\n"
        label = token.info.strip()[len("spoiler"):].strip() or "展開內容"
        return f'<details class="note-spoiler"><summary>{escape(label)}</summary>\n'
    parser.use(container_plugin, "spoiler", render=render_spoiler)
    parser.inline.add_terminator_char("|")
    parser.inline.ruler.before("text", "inline_spoiler", inline_spoiler)
    tokens = parser.parse(source)
    title = escape(note.get("title") or "無標題筆記")
    excerpt = ""
    for i, token in enumerate(tokens):
        if token.type != "inline":
            continue
        for j in range(len(token.children) - 1, 0, -1):
            link = token.children[j - 1]
            if link.type == "link_open" and token.children[j].type == "link_close":
                from markdown_it.token import Token
                token.children.insert(j, Token("text", "", 0, content=link.attrGet("href")))
        for child in token.children:
            attr = {"image": "src", "link_open": "href"}.get(child.type)
            if attr:
                target = urljoin(url, child.attrGet(attr))
                if parser.validateLink(target):
                    child.attrSet(attr, target)
        if not excerpt and token.level == 1 and not any(c.type == "mask_open" for c in token.children) and i and tokens[i - 1].type == "paragraph_open":
            excerpt = " ".join("".join(c.content for c in token.children if c.type in ("text", "code_inline")).split())
    body = parser.renderer.render(tokens, parser.options, {})
    anchor = "post-" + quote(str(note["shortId"]), safe="")
    stamp = f'<time datetime="{day}">{day}</time>'
    filename = f"{blog_path.stem}-{anchor}.html"
    page = post_template.replace("{{blog_url}}", escape(blog_path.name)).replace("{{title}}", title)
    page = page.replace("{{date}}", day).replace("{{body}}", body)
    summary = escape(excerpt[:85]) + ("…" if len(excerpt) > 85 else "")
    card = f'<a class="note-card" href="{filename}">{stamp}<h3>{title}</h3><p>{summary}</p></a>'
    return date.timestamp(), filename, page, card


with ThreadPoolExecutor(max_workers=4) as pool:
    posts = sorted(pool.map(article, (n for n in notes if n.get("publishedAt"))), reverse=True)


def render(template_name, destination, listing):
    before, rest = Path(template_name).read_text().split("<!-- published-notes -->")
    _, after = rest.split("<!-- /published-notes -->")
    html = before + listing + after
    html = html.replace('href="blog.html"', f'href="{escape(blog_path.name)}"')
    html = html.replace('href="index.html"', f'href="{escape(index_path.name)}"')
    Path(destination).write_text(html)


def cards(entries):
    if not entries:
        return "<p>目前沒有公開發表的筆記。</p>"
    return '<div class="note-cards">' + "\n".join(post[3] for post in entries) + "</div>"


for _, filename, page, _ in posts:
    blog_path.with_name(filename).write_text(page)
render("blog.html", blog_path, cards(posts))
if len(sys.argv) > 2:
    render("index.html", index_path, cards(posts[:3]))
