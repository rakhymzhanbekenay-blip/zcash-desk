# Zcash Desk

### v6 pickup verification

Run Tour.html for the one-minute Russian walkthrough. The tour uses disposable data and synthetic wallet rows. Pause and resume at any point. The same code checks are enforced on the local server.

After payment, the owner generates a six-digit pickup code and privately hands it to the buyer. A clerk enters it to release the matching order. It expires in 15 minutes, locks after five wrong attempts across clerks, and is consumed on successful pickup. Replacing the code, changing the assignment, recording a refund or changing the confirmed amount or transaction set revokes it. Keep codes out of public recordings except in disposable demos. The code proves possession only. It is independent of the payment memo. Codes are stored in plaintext on the local host and can be read by an administrator. Staff API responses, customer receipts and logs omit them. In the static demo the user can change roles and inspect all local data.

### Checkout

Owner receipts support an integer KZT or whole percentage discount (rounded to nearest KZT), customer notes and private drafts. Activate a draft before requesting payment. Only unpaid orders can be cancelled. Old QR codes can still receive funds. Refund records are manual bookkeeping only, never a wallet transfer. Even a partial record closes pickup and new requests. Gross payments remain unchanged. Daily reports use UTC+5 event registration times, net changes in unmatched count and current open balances. Earlier wallet events lacking a delta cannot contribute to historical totals.

The local server issues an HMAC-SHA256 verification link for the current receipt. Anyone with the link on that computer can compare amounts and status while the server runs. It does not validate an edited HTML file, prove payment on chain or work from a separate phone. Keep the SQLite signing key private. Transaction IDs stay in owner details. Static demo receipts have no server verification. Payment QR codes expose the test address, amount and memo to their holders.

**Primary category — I. Payments, Finance & Commerce** · Zcash Build Weekend · hackathon prototype

## Quick start

**Public browser demo:** https://zcash-desk-demo-kz.alpinecatfish128.chatgpt.site

The public site uses browser-local demo data; it does not connect to a wallet or the local server. Use the Help button for a guided explanation in Russian, Kazakh or English.

With Node.js 24:

```sh
npm ci
npm run build
npm test
npm run replay
npm start
```

No external npm dependencies are required. The local backend uses Node's built-in HTTP, crypto and SQLite modules; QR code source and fonts are vendored with their licenses. The optional testnet integration needs an independently configured zcash-cli. See [GITHUB-RU.md](GITHUB-RU.md) for upload instructions and the submission checklist.

## 1. Team

Before submission, confirm the registered Luma names and replace the contribution placeholders with each member’s actual work.

| Name | Role and personal contribution |
| --- | --- |
| Зангар | Confirm contribution before submission |
| Елнар | Confirm contribution before submission |
| Рахымжан | Confirm contribution before submission |

Aliya and Daniyar are fictional demo users. They are not team credits.

## 2. Project Description

At a small print shop two jobs can cost exactly the same. A payment may arrive in parts. Two staff members may serve the same pickup. Desk keeps the order open until the amount is covered, lets the owner review excess payments and records one pickup even when both clerks try concurrently.

The owner creates a job, assigns one or both staff, and requests the remaining ZEC amount. Staff only see assigned job names, numbers, creation times and operational statuses. The app uses English, Russian and Kazakh.

## 3. Zcash Integration

- The invoice button lets the owner request an installment up to the current balance with up to eight decimal places. It builds a [ZIP-321](https://zips.z.cash/zip-0321) URI and QR using a user-supplied testnet Sapling address, exact decimal amount and unpadded base64url memo. Each order gets a random reference. A request does not establish payment.
- Optional local server mode invokes a configured testnet zcash-cli. The owner requests a fresh [z_listreceivedbyaddress](https://zcash.github.io/rpc/z_listreceivedbyaddress.html) snapshot at one or more confirmations. Only Sapling outputs with an exact matching memo count (padded hex or memoStr). Change marked true is skipped. The engine deduplicates by transaction and output index, recomputes totals from the snapshot, and counts unknown references separately. It never matches on value alone. A changed total cancels earlier excess approval. A post-pickup discrepancy stays visible to the owner.
- The offline experiment feeds synthetic wallet rows to the same reconciliation function. Normal demo payments use an independent simulator. Testnet mode rejects simulator actions. Tests use injected responses. No live transfer has been verified.
- The wallet and the server operator can see incoming data. No wallet credentials are entered in the UI. No spend RPC is implemented. The host user controls the CLI, which may itself have spending access. Use a dedicated test wallet. QR holders can read the request address, amount and reference. Do not share it publicly. Payer identity is not established by a memo.
- In the local server version, staff API responses omit price, amount paid, memo, address, other staff assignments and audit history. Server-side capability links determine roles. A staff member can infer changes from revision updates. Keep names generic. No customer contact fields are needed. The browser-only demo stores all sample state locally and its role selector is purely illustrative.

## 4. Installation

For the demo open **dist/index.html** in a modern desktop browser. No install, wallet or internet required. Use fake data. For role enforcement use Node.js 24 with built-in SQLite. No npm install or external database is required. Extract the ZIP to a writable folder. Optional rebuild from source with `node build.js`.

## 5. Running the Project

On Windows double-click **Start-Windows.cmd**, or run `node server.js`. Keep the terminal private. It prints three temporary private links for owner, a and b. Open each in its own tab on the same machine. The address fragment is removed after entry. The links change after restart. The local service listens on 127.0.0.1 port 4173. Stop with Ctrl+C. SQLite files stay on that computer. The demo menu resets only demo data.

Optional Testnet path for an experienced reviewer with a compatible, synced local zcashd test wallet and zcash-cli on PATH. Use a dedicated testnet Sapling receiver already in the wallet. Verify the wallet supports the RPC and memoStr. In a fresh PowerShell session run

```powershell
$env:ZD_TESTNET_ADDRESS = Read-Host "Your testnet Sapling receiving address"
if (-not $env:ZD_TESTNET_ADDRESS) { throw "Testnet address required" }
node server.js
```

Check that the terminal says TESTNET. Create two orders, open one ZIP-321 request, check the wallet displays the right test address and memo, then use only test coins from a compatible test wallet. Click Sync wallet after confirmation. Only the matching order should change. For split payments preserve the memo across both. Sync again before generating the pickup code and before pickup. Stop the process and open a fresh shell to return to demo mode. Testnet uses testnet.sqlite, locked to the initial receiver. The app checks the Bech32 envelope, the wallet must validate the receiver. Do not use mainnet funds.

## 6. Testing

Run `node --test test.js` with Node.js 24. The 35 automated checks cover role responses, two concurrent HTTP pickup requests against SQLite, stale input, amount checks, manual excess approval, snapshot rollback, duplicated or contradictory rows, memo matching, QR construction, translations and offline rendering in a JS harness. Tests run in memory. A test-only address fixture exercises checksum syntax and must never receive funds.

1. In demo mode compare #1055 and #1054. Both cost 25,000 KZT. #1055 already has 18,000 credited. Apply its 7,000 balance. #1054 must remain unpaid.
2. As owner, create a pickup code and keep it for the next step. As Aliya, enter it to release #1055. As Daniyar, try a repeat pickup. The owner log must show one successful release and one rejection.
3. As owner review the excess on #1052. Until approval, pickup is paused. Approval does not refund funds.
4. Open Test matching in the main navigation. The unmatched output stays unassigned. B receives 0.09 ZEC, stays at 0.09 on replay, then reaches 0.125 ZEC. A stays unpaid.
5. Inspect the owner and staff tabs separately in the server version. Only the owner sees the financial history. Switch languages in the top bar. Close the order drawer before changing roles.
6. Reassign a job before pickup and verify it disappears for the previous clerk. Owner CSV exports contain only filtered totals, IDs, mode and statuses. Columns ending in _zat count zatoshis. The itemized receipt includes customer-facing line labels and prices for new receipts. The individual printable customer statement omits memo, order title and staff history. It is not a fiscal receipt.

For a narrated live screen capture open Tour.html and press the start button. It plays the app in Russian on disposable data for about one minute. Use the microphone button in desktop Chrome, share only the tour tab and download the local WebM at the end. A Windows screen recorder is a fallback. Rebuild via `node build.js` followed by `node tour.js`. Test on your device before recording. The tour is also available at /Tour.html.

Run `node replay.js` to reproduce the local server example offline. Two new orders share a price. The runner decodes the generated ZIP-321 memo, injects synthetic wallet snapshots through the adapter and sends two concurrent HTTP requests. It fails if matching or pickup results differ from the expected values. The promo video illustrates this run. It is an animation, not footage of a live wallet.

## 7. Project Limitations

- Prototype for test data. The static version is a single-browser simulator. Use the local server for actual access checks. Link possession grants the role. No multi-device deployment, account recovery, production login, rate limiting or encrypted local database. A local administrator can edit records. Audit history is not tamper-proof.
- Price is fixed at a fictional 200,000 KZT per ZEC, integer KZT input, 500 zatoshis per KZT. No FX or cash settlement. No refunds or proof of physical delivery.
- Local wallet support is experimental. It needs a compatible CLI and commissioned test wallet, performs asynchronous manual reads, uses a single receiver, one confirmation and a one-minute freshness check. A valid-looking memo does not prove sender identity. Stale or orphaned payments can require manual review. Reused addresses and shared QR codes can link orders off-chain. Only pickup recording is atomic. Never use for real goods.
- Neither the live wallet flow nor visual behaviour on Windows/iPhone has been verified. No current transaction or prize claim is made.

## Original work, timing and attribution

The initial prototype was prepared before the event. The later public demo includes an in-app Help guide and a receipt-entry placeholder fix. The team proposed the merchant use case and localization goals. ChatGPT/Codex substantially assisted in product scoping, UI design, source generation, translations, tests and documentation. The team should review the code and add its actual member contributions and changes during the event. The earlier Zcash Pay concept video describes a different version.

The Desk application and tests were written for this project. Third-party source is in src/vendor. QRCode for JavaScript by Kazuhiko Arase (MIT) is distributed via qrcode-terminal, bundled locally with a small CommonJS loader. See MIT.txt and QR-LICENSE. Inter fonts are bundled under the SIL Open Font License, see OFL.txt. Design references include [Shopify order search](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/order-management/search-orders) and [Square fulfillment](https://squareup.com/help/us/en/article/6923-pickup-orders-on-square-point-of-sale). No third-party UI assets were copied.

Before submission, compare against [Build Weekend](https://buildz.cash/), complete member details, record a narrated screen demo of the final working version and provide the accessible GitHub repository and full commit hash in the form. Never commit local databases, private role links or wallet credentials.


### Wallet checks in v3

The adapter targets the [zcashd 6.12.2 chain info schema](https://zcash.github.io/rpc/getblockchaininfo.html). It checks testnet, initial_block_download_complete, matching block and header counts, and a stable tip hash around the read. An interrupted sync or restart invalidates the pickup window. Retry after a tip change. A disconnected node can still report an old tip. This is a prototype, with no independent consensus check. Run one server per database. The demo uses no external wallet.

For a reproducible server exercise run `node replay.js` in a terminal. It uses synthetic wallet rows in memory. No coins are sent.
