# joeysprite.github.io

Source for my portfolio site, built with [Quarto](https://quarto.org).

## Add an article

1. Copy a folder in `posts/` and rename it. The folder name becomes the web address.
2. Edit `index.qmd`: title, description, date and `categories` (the tags).
3. Preview with `quarto preview`.
4. Commit and push to `main`. GitHub rebuilds the site.

If an article runs code, render it on your computer first and commit the `_freeze/` folder too. GitHub doesn't run the code.

**Tags:** Causal Inference, Forecasting, Experimentation, Sports Analytics

## Before launch

- Delete the two `posts/sample-*` folders
- Remove the `noindex` lines in `_quarto.yml`
