# Portfolio, Khalis Touati

My online CV and project portfolio, made for the Professional English module (R3.12) at IUT Annecy.

**Live site:** http://51.83.36.122/~toukha/portfolio/

The page is designed as an annotated Jupyter notebook: each part of the CV is a code cell with its output, and handwritten notes sit in the margin.

## Features

- Skills chart with a table view, languages chart and experience timeline, drawn in plain HTML and CSS
- Project gallery with filters by tool and work type; each project opens in a pop-up window
- The CV opens in a pop-up and can be downloaded as a PDF
- Light and dark themes, keyboard navigation, responsive down to mobile
- A contact form that prepares an email in the visitor's own email app (no server needed)

## Tech

HTML, CSS and vanilla JavaScript. No framework, no CMS, no build step.

## Structure

```
index.html        page structure
css/style.css     styles and the two themes
js/data.js        all the content (CV, skills, projects): edit this file to update the site
js/app.js         rendering and interactions
assets/           CV in PDF (not included in this repository) and project screenshots
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server
```
