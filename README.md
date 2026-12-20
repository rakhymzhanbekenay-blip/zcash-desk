# Zcash Desk

**Private Zcash Payments for Small Businesses**

Zcash Desk is a merchant dashboard designed to help small businesses manage orders, track Zcash payments, handle partial payments, and verify customer pickups.

Built for **Zcash Build Weekend 2026**.

**Category:** Payments, Finance & Commerce

## Key Features

- **Order Management** — create, search, filter, sort, and manage customer orders.
- **Zcash Payments** — generate payment requests using ZIP-321 payment URIs and QR codes.
- **Partial Payments** — track installments, outstanding balances, and excess payments.
- **Payment Matching** — reconcile wallet transactions with orders using payment references and memos.
- **Digital Receipts** — create, print, and download receipts.
- **Pickup Verification** — generate pickup codes and prevent duplicate pickup confirmation.
- **Staff Management** — assign orders and provide role-based access.
- **Reports & Activity Logs** — review daily activity and order changes.
- **Multilingual Interface** — English, Russian, and Kazakh.

## Screenshots

Screenshots are stored in `docs/screenshots/` in this repository. The relative paths below automatically display them on GitHub.

### Dashboard
![Dashboard](docs/screenshots/01-dashboard.jpg)

### Receipt Editor
![Receipt Editor](docs/screenshots/02-receipt-editor.jpg)

### Receipt
![Receipt](docs/screenshots/03-receipt.jpg)

### Payment Matching
![Payment Matching](docs/screenshots/04-matching.jpg)

![Matched Payments](docs/screenshots/05-matched.jpg)

### Staff Management
![Staff Management](docs/screenshots/06-staff.jpg)

### Daily Report
![Daily Report](docs/screenshots/07-daily-report.jpg)

### Help
![Help](docs/screenshots/08-help.jpg)

### Pickup Verification
![Pickup Code](docs/screenshots/09-pickup-code.jpg)

![Blocked Pickup](docs/screenshots/10-blocked.jpg)

### Activity Log
![Activity Log](docs/screenshots/11-activity.jpg)

## Technology

- JavaScript
- HTML and CSS
- Node.js
- SQLite
- ZIP-321 payment requests
- Optional Zcash testnet wallet integration through `zcash-cli`
- HMAC-SHA256 receipt verification

## Installation

Requirements: Node.js.

```bash
npm ci
npm run build
npm test
npm run replay
npm start
```

On Windows, the application can also be launched using `Start-Windows.cmd`.

The local server uses SQLite for local data storage.

## Zcash Integration

Zcash Desk supports ZIP-321 payment requests with payment amounts and order references.

The optional local wallet integration uses a configured Zcash testnet wallet and `zcash-cli` to retrieve transaction data. Payments are matched using payment references and memos, rather than amounts alone.

The project also includes an offline payment-matching experiment using synthetic wallet data.

**Important:** Creating a payment request does not confirm that a payment has been received. This project is a prototype and is not intended to process real customer payments.

## Testing

```bash
npm test
npm run replay
```

The automated tests cover payment matching, ZIP-321 generation, access roles, pickup verification, validation, translations, and offline replay.

## Project Video

[Watch the project presentation on Telegram](https://t.me/zcashkz/595/1625)

## Team

| Member | Contribution |
|---|---|
| Rakhymzhan | Initial project idea, product direction, development coordination, and GitHub submission |
| Zangar | Product concept development and feedback on checkout and pickup workflows |
| ELNAR | Application improvements, project materials, and demo video |

## Repository

[GitHub Repository](https://github.com/rakhymzhanbekenay-blip/zcash-desk)

[Latest Commit](https://github.com/rakhymzhanbekenay-blip/zcash-desk/commit/4764628cbb3f2833b445cf606de420144277a0af)

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

Third-party components retain their respective licenses.
