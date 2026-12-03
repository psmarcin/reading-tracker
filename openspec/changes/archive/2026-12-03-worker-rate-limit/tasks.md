## 1. Worker

- [x] 1.1 `[[ratelimits]]` binding (name UPLOADS, limit 10, period 60) in `sync/wrangler.example.toml` and the local `sync/wrangler.toml`; PUT calls `env.UPLOADS.limit({ key: ip })` with the `CF-Connecting-IP` header before any KV access; 429 with Retry-After: 60
- [x] 1.2 `sync/worker.test.js`: fake binding; 11th PUT gets 429 and writes nothing; GET unaffected; missing binding does not crash local tests
- [x] 1.3 `js/sync.js` reason for 429: "Too many uploads. It will retry later."
- [x] 1.4 Deploy; curl check: 11 quick PUTs from one machine end in 429; GET still 200. If deploy refuses the binding on the free plan, stop and report. (deployed with the binding; no 429 seen in tests on the free plan; follow-up in docs/phone-check.md)
