# Nowshin Ara Nini — Portfolio

Personal portfolio for **Nowshin Ara Nini**, a Computer Science and Engineering student at BRAC University interested in data science, machine learning, and analytics.

🌐 **Live site:** [nowshin-ara-nini.github.io](https://nowshin-ara-nini.github.io)

## About

The site introduces Nowshin, highlights selected projects and extracurricular experience, and provides links to her résumé and professional profiles. It is built with semantic HTML, CSS, and vanilla JavaScript, with no framework or package installation required.

## Featured work

- **Retail inventory analytics** — Tableau dashboard for sales, inventory performance, and business KPIs.
- **Smart inventory demand forecasting** — Python forecasting workflow with engineered time-series features and chronological validation.
- **News topic classification** — DistilBERT model with a FastAPI service and Next.js interface.
- **FloodCare BD** — Geospatial analysis and optimization for flood-related healthcare access.
- **Earthquake building damage assessment** — Multi-class modeling with grouped evaluation and model interpretation.

The portfolio also includes projects in progress. Visit the live site for descriptions and project links.

## Run locally

From the project folder, start a local web server:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). On Windows, you can also run `start.bat`; on macOS or Linux, run `sh start.sh`.

## Project structure

```text
├── index.html       # Portfolio content
├── styles.css       # Main styles
├── revision.css     # Layout and visual refinements
├── enhance.css      # Additional visual effects
├── main.js          # Navigation, intro, reveals, and page interactions
├── enhance.js       # Project carousel and interactive effects
└── public/assets/   # Cat artwork and résumé
```

Keep the asset folder in place so the artwork and résumé links continue to work. Google Fonts are loaded online; system fonts are used as fallbacks.

## Deployment

The site is published with GitHub Pages. Changes pushed to the configured publishing branch are deployed through the repository’s GitHub Actions workflow.
