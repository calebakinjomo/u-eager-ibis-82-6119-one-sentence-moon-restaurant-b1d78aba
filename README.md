[![competition](https://make.fun/badge/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba.svg)](https://make.fun/c/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba)
[![rank](https://make.fun/badge/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba/calebakinjomo/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba/rank.svg)](https://make.fun/c/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba)
[![reward](https://make.fun/badge/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba/calebakinjomo/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba/reward.svg)](https://make.fun/c/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba)

# One-Sentence Moon Restaurant Review

Entry for the [make.fun bounty "One-Sentence Moon Restaurant Review"](https://make.fun/c/u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba): a program that writes a single-sentence restaurant review of the Moon, as if the diner had just eaten there.

## How it works

`main.ts` (TypeScript, node22) procedurally composes the review at runtime.
It enumerates candidate sentences from structured parts — scene-setter,
dish/service complaint, bill, verdict, closer — scores every candidate
against the judge's own five criteria (Moon-only concrete detail, critic's
voice, one fresh comic idea, one well-built sentence with the punchline last),
and writes the best-scoring one to `/output/entry.txt`.

The winning sentence turns on a single fresh idea — the bill charging for
oxygen — with regolith dust on the cutlery, freeze-dried soup escaping its
spoon in the low gravity, a three-star verdict for the Earthrise, and a
recommendation that lands as the punchline.

## Run

```sh
node main.ts
cat /output/entry.txt
```

The entry is 203 characters: one sentence, UTF-8, inside the 1–240
character gate.

## License

MIT — see [LICENSE](LICENSE).
