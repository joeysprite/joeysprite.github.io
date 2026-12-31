# Portfolio site (Quarto, GitHub Pages)

- Joe is new to git. Explain git steps in plain words and show changes before pushing. A push to `main` publishes.
- Three sections: `causal/`, `sports/<sport>/` and `idioms/`. Articles live in `causal/<slug>/index.qmd` or `sports/<sport>/<slug>/index.qmd`. A new sport needs its own listing in `sports/index.qmd`.
- The idiom page reads the public Puente-Al-Giorno repo at build time. Never push to that repo from here.
- Article tags: use only these tags unless Joe adds one: Causal Inference, Forecasting, Experimentation, Sports Analytics.
- Analysis code lives in the `Sports-Analytics` and `CausalInference` repos; articles link to it.
- Public or simulated data only. Nothing from work.
- Run `quarto render` before committing. If code ran, commit `_freeze/` too; the GitHub build has no Python or R packages.
- The causal section is hidden until Joe has employer sign-off. Don't publish it, link to it or add it to the menu until he says so.
