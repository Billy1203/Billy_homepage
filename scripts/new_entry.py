"""Create one Jekyll article beside its future media. See CONTENT_GUIDE.md."""
import argparse
from datetime import date
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def main():
    cli = argparse.ArgumentParser(description="为足迹、项目或论文新建独立目录和 index.md。")
    cli.add_argument("kind", choices=("plog", "project", "publication"))
    cli.add_argument("slug", help="网址短名，用小写英文字母、数字或连字符，例如 bay-walk")
    cli.add_argument("--title", help="单语标题（中文或英文），双语时填英文")
    cli.add_argument("--title-zh", help="中文标题，可单独提供")
    cli.add_argument("--date", default=date.today().isoformat(), help="日期 YYYY-MM-DD，默认今天")
    cli.add_argument("--type", help="足迹分类，例如 trip、essay、relocation、journey")
    cli.add_argument("--draft", action="store_true", help="添加 published: false，将文章设为草稿")
    args = cli.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.slug):
        cli.error("短名只能包含小写英文字母、数字和分隔用的连字符。")
    try:
        if date.fromisoformat(args.date).isoformat() != args.date:
            raise ValueError
    except ValueError:
        cli.error("请按 YYYY-MM-DD 填写有效日期。")
    if args.type and args.kind != "plog":
        cli.error("--type 仅用于足迹。")
    title = (args.title or "").strip()
    zh = (args.title_zh or "").strip()
    if not title and not zh:
        cli.error("请提供 --title 或 --title-zh。")

    slug = args.date[5:] + "-" + args.slug
    year = ROOT / ("_" + args.kind + "s") / args.date[:4]
    folder = year / slug
    if year.resolve() != year:
        cli.error("内容目录包含符号链接，已停止创建。")
    template = (ROOT / "_templates" / (args.kind + ".md")).read_text(encoding="utf-8")
    fields = {"title": json.dumps(title or zh, ensure_ascii=False), "date": args.date, "slug": slug}
    if args.type:
        fields["type"] = json.dumps(args.type, ensure_ascii=False)
    if title and zh:
        fields["# title_zh"] = json.dumps(zh, ensure_ascii=False)

    head, body = template[4:].split("\n---\n", 1)
    lines = []
    for line in head.splitlines():
        key = line.partition(":")[0]
        if key in fields:
            line = f"{key.lstrip('# ')}: {fields[key]}"
        lines.append(line)
    if args.draft:
        lines.append("published: false")
    if title and zh:
        body = ('\n<div class="lang-en" markdown="1">\n\n<!-- English -->\n\n</div>\n'
                '\n<div class="lang-zh" markdown="1">\n\n<!-- 中文 -->\n\n</div>\n')
    try:
        folder.mkdir(parents=True)
        with (folder / "index.md").open("x", encoding="utf-8") as file:
            file.write("---\n" + "\n".join(lines) + "\n---\n" + body)
    except FileExistsError:
        cli.error(f"目录已存在，未覆盖任何文件：{folder}")
    print(folder / "index.md")


if __name__ == "__main__":
    main()
