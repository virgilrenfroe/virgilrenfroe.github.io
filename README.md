# seethesystems.com

![See the Systems](og.jpg)

Source for the portfolio site at https://seethesystems.com/: the front page, the interactive STEM labs index, the architecture page, and the "How I test AI" page.

## Pages

- `/`: front page
- `/labs/`: index of the interactive STEM labs
- `/architecture/`: how the labs are built
- `/testing/`: how the AI-built work is tested, with golden, red-team, and holdout sets

The labs themselves live in their own repositories and are linked from `/labs/`.

## Hosting

Static files served by GitHub Pages, with the custom domain in `CNAME`. No build step.

## Third-party notices

See [architecture/THIRD_PARTY.md](architecture/THIRD_PARTY.md).

## License

MIT. See [LICENSE](LICENSE). Third-party material keeps its own license, as listed in the notices above.
