"""Builds the site into _site/ from data/*.json and templates/*.html.

    pip install jinja2
    python build.py
"""
import json
import os
import shutil
import urllib.request
from datetime import datetime
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).parent
OUT = ROOT / "_site"
STATIC = ["assets", "main.3f6952e4.css", "main.70a66962.js"]

# (template, output file, menu label, title, search description)
PAGES = [
    ("index.html", "index.html", "Home", "Siddhant Singh Chauhan | Data & Business Analyst",
     "Siddhant Singh Chauhan is a Data Analyst at Amlgo Labs in Kanpur, India, working with SQL, Python and Power BI."),
    ("works.html", "works.html", "Works", "Works | Siddhant Singh Chauhan",
     "Data analytics projects by Siddhant Singh Chauhan: Power BI dashboards, SQL and Python pipelines, with case studies."),
    ("about.html", "about.html", "About me", "About | Siddhant Singh Chauhan",
     "Experience, education and background of Siddhant Singh Chauhan, Data Analyst at Amlgo Labs."),
    ("resume.html", "resume.html", "Resume", "Resume | Siddhant Singh Chauhan",
     "Resume and skills of Siddhant Singh Chauhan: SQL, Python, Power BI, DAX, data modeling and business analysis."),
    ("certificates.html", "certificates.html", "Certificates", "Certificates | Siddhant Singh Chauhan",
     "Certifications in databases, data analytics, cloud and Excel earned by Siddhant Singh Chauhan."),
    ("contact.html", "contact.html", "Contact", "Contact | Siddhant Singh Chauhan",
     "Get in touch with Siddhant Singh Chauhan, Data Analyst based in Kanpur, India."),
]


def load(name):
    return json.loads((ROOT / "data" / f"{name}.json").read_text(encoding="utf-8"))


def github_activity(cfg, projects):
    """Latest public repos that have a description. A failed request only hides the section."""
    summaries = {p["repo"]: p["summary"] for p in projects if p.get("repo")}
    request = urllib.request.Request(
        f"https://api.github.com/users/{cfg['user']}/repos?per_page=100&sort=pushed",
        headers={"Accept": "application/vnd.github+json", "User-Agent": "portfolio-build"})
    if token := os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            repos = json.load(response)
    except Exception as error:
        print(f"warning: GitHub activity skipped ({error})")
        return []
    rows = []
    for repo in repos:
        text = summaries.get(repo["name"]) or repo["description"]
        if repo["fork"] or repo["name"] in cfg["hide"] or not text:
            continue
        pushed = datetime.fromisoformat(repo["pushed_at"].replace("Z", "+00:00"))
        rows.append({"name": repo["name"], "url": repo["html_url"], "text": text,
                     "language": repo["language"], "date": f"{pushed.day} {pushed:%b %Y}"})
    return rows[:cfg["show"]]


def main():
    site, projects = load("site"), load("projects")
    env = Environment(loader=FileSystemLoader(ROOT / "templates"), autoescape=True,
                      undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
    env.globals.update(
        site=site, projects=projects, experience=load("experience"), skills=load("skills"),
        certificates=load("certificates"), activity=github_activity(site["github"], projects),
        nav=[{"file": page[1], "label": page[2]} for page in PAGES],
        tags=list(dict.fromkeys(t for p in projects for t in p["tags"]
                                if sum(t in q["tags"] for q in projects) > 1)))

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "works").mkdir(parents=True)
    for name in STATIC:
        source = ROOT / name
        shutil.copytree(source, OUT / name) if source.is_dir() else shutil.copy2(source, OUT / name)

    urls = []

    def write(template, path, active, title, description, root="./", **extra):
        html = env.get_template(template).render(
            path=path, active=active, title=title, description=description, root=root, **extra)
        (OUT / path).write_text(html, encoding="utf-8", newline="\n")
        if path != "404.html":
            urls.append(site["url"] + ("" if path == "index.html" else path))

    for template, path, _, title, description in PAGES:
        write(template, path, path, title, description)
    for project in projects:
        if "case" in project:
            demo = load("crash_returns") if project["case"].get("demo") == "crash" else None
            write("case.html", f"works/{project['slug']}.html", "works.html",
                  f"{project['title']} | Siddhant Singh Chauhan", project["summary"],
                  root="../", project=project, demo=demo)
    write("404.html", "404.html", "", "Page not found | Siddhant Singh Chauhan",
          "This page does not exist.", root="/aboutme/")

    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
    print(f"built {len(urls)} pages into {OUT}")


if __name__ == "__main__":
    main()
