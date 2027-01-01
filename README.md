# joeysprite.github.io

Source for my portfolio site, built with [Quarto](https://quarto.org).

## Add an article

1. Copy a sample folder in `causal/` or `sports/<sport>/` and rename it. The folder name becomes the web address.
2. Edit `index.qmd`: title, description, date and `categories` (the tags).
3. Preview with `quarto preview`.
4. Commit and push to `main`. GitHub rebuilds the site.

If an article runs code, render it on your computer first and commit the `_freeze/` folder too. GitHub doesn't run the code.

**Tags:** Causal Inference, Forecasting, Experimentation, Sports Analytics

## Daily idiom

The site rebuilds every night and reads the day's pair from the [Puente-Al-Giorno](https://github.com/joeysprite/Puente-Al-Giorno) schedule. Nothing to do by hand.

To change the favorites at the bottom of that page, edit the entry numbers in `idioms/favorites.json`. `idioms/puente.css` is the layout, which follows the Puente emails, and `idioms/puente.js` fills in the pairs. After changing either one, raise the `?v=` number in `idioms/index.qmd` so browsers pick it up.

`idioms/whitepaper.pdf` is a copy of `WHITEPAPER.md` from that repo. It doesn't update by itself.

## Influences

Edit `influences.qmd` to change books or podcasts; `influences.css` holds the layout.

Book quotes go in `book-quotes.json`, inside the square brackets after the book's name. A book can have several, separated by commas: `[{"quote": "First quote.", "page": "12", "impact": "How it has impacted me."}, {"quote": "Second quote.", "page": "Chapter 9", "impact": "..."}]`. The quote goes on the left page and `impact` on the right; `impact` can be left out. Nothing shows on the site until the first quote is in; after that, clicking a book with a quote opens it on a computer, and tapping any book on a phone shows its details. Add `?preview` to the page address to try it with sample text. A book's name there must match its `title` in `influences.qmd`.

## Landing page

`index.qmd` is the page, `home.css` is its layout, and `home.js` adds today's idiom pair and the Average Strength dots. To add a league, copy the `<div class="sp dark">` block.

## Before launch

- Delete the two `sample-*` folders in `causal/` and `sports/hockey/`
- Remove the `noindex` lines in `_quarto.yml`
