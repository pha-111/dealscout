# DealScout — Black Friday Deal Finder

A static, offline-first Black Friday / Cyber Monday deal finder. Every deal was found and price-checked by an AI agent on 27 November 2026 against a named deals source that names the store; each card shows the sale price, usual price, discount, verdict (NEW LOW / STRONG DEAL / DECENT / ROUTINE / INFLATED) with evidence, the check time and the source.

- Search and filters by category, store, minimum discount and verdict, plus sorting — all working offline.
- No build step, no network requests: serve `app/` with any static server and open `app/index.html`.
- 34 verified deals across Audio, Computing, TVs, Gaming, Home & Kitchen and Toys & LEGO.

Referral code: `pha`

## Run it

```sh
python3 -m http.server 8080 --directory app
# then open http://localhost:8080
```

Or simply open `app/index.html` in a browser (all data is local).

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` via `vendor/makefun-frontend.ts`.

Built for the make.fun bounty "Build the best real Black Friday deal finder" (black-friday-deal-finder-01).

## License

MIT — see [LICENSE](LICENSE).
