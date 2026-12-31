# Siddhant Singh Chauhan — Portfolio

Personal portfolio site for **Siddhant Singh Chauhan**, a Data Analyst at Amlgo Labs based in Kanpur, India.

🌐 **Live site:** [beepsid.github.io/aboutme](https://beepsid.github.io/aboutme/)

---

## Editing the site

The pages are generated. Content lives in `data/`, so most changes are one edit there:

| To change | Edit |
|---|---|
| Projects and case studies | `data/projects.json` |
| Job and education | `data/experience.json` |
| Certificates | `data/certificates.json` |
| Skills | `data/skills.json` |
| Home text, "right now" list, links, resume file | `data/site.json` |

Images go in `assets/images/`. A project with a `case` section gets its own page under `works/`; a project without one links straight to its first link.

Pushing to `main` builds and deploys the site. It also rebuilds daily to refresh the "Latest on GitHub" section, which lists public repos that have a description on GitHub or a summary in `projects.json`.

---

## Certifications

- Meta Database Engineer Professional Certificate — Meta & Coursera (Sep 2024)
- Deloitte Australia Data Analytics Job Simulation — Forage (Jun 2026)
- Google Cloud Arcade Base Camp — Google Cloud (Sep 2024)
- Advanced Excel: Dashboards, Power Tools & AI Analysis — SkillCourse (Jul 2026)
- Microsoft PL-300: Power BI Data Analyst — in progress

---

## Tech stack

| Layer | Tools |
|---|---|
| Languages | Python, SQL, DAX |
| Cloud & DB | GCP BigQuery, Cloud Storage, MySQL, PostgreSQL |
| Analytics | ETL Pipelines, EDA, KPI Reporting, Anomaly Detection |
| BI & Reporting | Power BI, Tableau, Looker Studio, Excel |
| Dev tools | Git, GitHub, Jupyter Notebook |
| Site | Python + Jinja2 generator, Bootstrap 3, CSS, vanilla JS |
| Hosting | GitHub Pages |
| Contact form | Formspree |

---

## Structure

```
aboutme/
├── data/                  # Site content (JSON)
├── templates/             # Page layouts (Jinja2)
├── assets/                # Images, site.css, site.js
├── build.py               # Generates _site/
├── main.3f6952e4.css      # Base theme (Bootstrap 3)
└── main.70a66962.js       # Base scripts (jQuery, Typed.js, Bootstrap)
```

---

## Local development

```bash
git clone https://github.com/beepsid/aboutme.git
cd aboutme
pip install jinja2
python build.py
python -m http.server -d _site
```

Then open http://localhost:8000.

---

## Contact

- Email: siddhantsinghchauhan1@gmail.com
- LinkedIn: [linkedin.com/in/sidhnt](https://linkedin.com/in/sidhnt)
- GitHub: [github.com/beepsid](https://github.com/beepsid)
