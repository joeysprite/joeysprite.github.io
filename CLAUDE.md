# Portfolio site (Quarto, GitHub Pages)

- Joe is new to git. Explain git steps in plain words and show changes before pushing. A push to `main` publishes.
- Articles live in `posts/<slug>/index.qmd`. Use only these tags unless Joe adds one: Causal Inference, Forecasting, Experimentation, Sports Analytics.
- Analysis code lives in the `Sports-Analytics` and `CausalInference` repos; articles link to it.
- Public or simulated data only. Nothing from work.
- Run `quarto render` before committing. If code ran, commit `_freeze/` too; the GitHub build has no Python or R packages.
