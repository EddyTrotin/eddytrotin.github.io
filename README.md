# Eddy Trotin

[Portfolio](https://eddytrotin.github.io/) · Product & Software Engineer

The site runs directly from `site/` using HTML, CSS and JavaScript. Images and fonts are stored locally. There are no packages to install.

## Preview

Open `site/index.html` in a browser. To test over HTTP, run `python -m http.server 8000 --bind 127.0.0.1 --directory site` from the repository root and visit [localhost](http://127.0.0.1:8000/).

## Edit

- `site/index.html` contains the main sections, profile and contact links.
- `site/content.js` contains the projects and skills.
- `site/app.js` handles navigation, project details and email copying.
- `site/motion.js` and `site/plane.js` animate the hero and footer.
- `site/lab*.js` and `site/lab*.css` implement the interactive examples.
- `site/assets/` holds artwork and logos. The Geist font license is in `site/fonts/OFL.txt`.

## Publish

Each push to `main` runs the [Pages workflow](../../actions/workflows/deploy.yml). It checks the static files and publishes only `site/` through GitHub Pages. The repository's Pages source must be set to **GitHub Actions**.

To undo a release, revert its commit on `main`. GitHub Actions will publish the previous version.
