# ParcelBridge v3 security testing

## Verified database checks — 2026-11-25
A transactional SQL test used fictional auth users, organizations, memberships and a shipment, then switched to the authenticated database role with simulated JWT subject claims. All assertions passed and the transaction was rolled back.

- Unrelated recipient cannot read the shipment.
- Assigned recipient can read and submit a request.
- Recipient cannot approve a request.
- Unassigned courier cannot approve a request.
- Assigned verified courier can approve; decision timestamp and actor are recorded.
- Finalized decision cannot be changed by courier.

## Signed-in parcel handoff — 2026-12-09

Three isolated Chromium sessions signed in with password authentication against the development Supabase project. The shopper used a 390 px viewport. The retailer and courier used desktop viewports.

- The shopper saved a profile preference. The retailer linked a new parcel using the shopper’s ParcelBridge reference.
- The shopper edited the preference for that parcel and authorised it. The retailer saw the pending instruction. After courier assignment, the courier accepted. Reloading both dashboards showed the decision. All three accounts signed out successfully.
- In a second run the courier declined an instruction. The shopper used **Revise declined instruction**, edited it, and authorised a new request. Both dashboards showed the new acceptance and retained the earlier decline. The shopper’s saved profile preference stayed intact.

Test accounts were pre-confirmed, business memberships were pre-verified, and courier assignment was performed directly on the test shipment. No carrier API was used. All test records were removed.

## Courier decline reasons — 2026-12-09

In separate shopper, retailer and courier Chromium sessions, a rejection with no selected reason left the request pending. The assigned courier chose “Pickup location unavailable” and declined. The shopper and retailer saw the reason after reloading. The shopper revised the instruction and the courier accepted. The acceptance carried no decline reason, and the original decline retained its reason in the request history.

## Retailer assignment — 2026-12-13

Four separate Chromium sessions used one shopper, one retailer and two pre-verified, listed test couriers. The shopper and retailer used 390 px viewports.

- The retailer chose the first courier when creating a parcel and selected the second after reading the shopper’s instruction on an unassigned parcel. Both used the same saved shopper preference.
- Each courier saw only its own parcel and instruction. Both accepted. The shopper and retailer saw both decisions after reload. The four accounts signed out and all fixtures were removed.
- A separate rolled-back database check confirmed the retailer could not replace an assigned courier or choose an unlisted courier. The shopper could not read the courier directory.

The directory projects names and IDs for verified, listed couriers to verified retailer members. New courier listings default to off.

## Administrator verification and courier listing — 2026-12-13

Three independent Chromium sessions used a temporary administrator, a verified retailer and a pending courier. The administrator enrolled a test authenticator, verified the business, then listed and removed it. The courier dashboard became available after verification. The retailer could select the courier only while listed. The administrator signed out, signed in again and verified a fresh code with the existing authenticator. The business list stayed hidden until verification.

A separate rolled-back database check confirmed the administrator directory policy hid the test organization at AAL1 and returned it at AAL2. Test accounts were provisioned directly. Email confirmation and recovery were outside this test.

## Account links — 2026-12-13

At 390 px in Chromium, simulated authentication responses exercised registration, confirmation, resend, throttling, expired links, and a password recovery callback through the app’s Supabase browser client. Refreshing during recovery preserved the form. Mismatched entries sent no update. Matching entries triggered one update and sign-out. A separate pre-confirmed development account passed password sign-in, dashboard reload and sign-out against the development service.

Inbox delivery, redirect configuration and password changes through an actual emailed link remain unverified.

## Pending instruction and withdrawal — 2026-12-13

Two shopper tabs and separate retailer and courier accounts used the development database. A second submission from an older tab showed the existing pending instruction. Choosing to keep the instruction left it pending. After withdrawal, a courier working from an older screen could no longer accept it. The shopper edited the withdrawn text and authorised a replacement. The courier accepted first and a subsequent withdrawal attempt preserved that acceptance. Both history entries remained visible to the three participants, and the unrelated courier saw neither.

A separate rolled-back check verified that the shopper could withdraw but could not decide a request. The retailer and both courier accounts could not withdraw it.

## Parcel search and history — 2026-12-13

Three signed-in Chromium sessions used a shopper, a retailer and a courier with three development parcels. At a 390 px viewport, partial reference search ignored case and surrounding spaces. A prior decline remained in the history while the latest instruction determined the status filter. Clearing filters kept the shopper’s unsent draft. The courier accepted one request and declined another from the pending list. After refresh, each dashboard showed the correct parcel for accepted, declined and no instruction. Sign-out cleared the filters. Width checks passed at 390 and 1280 px.

## Locker service receipts — 2026-12-13

The development ledger records manually attested test handoffs. The sample fee is €1.20 per confirmed parcel. The operator code identifies the host. A receipt reference lets both parties match a service. The software does not book locker space, independently verify deposits, invoice couriers or transfer funds.

Five signed-in Chromium sessions covered a shopper, retailer, assigned courier, partner courier and unrelated courier. Pending and declined receipts carried zero charge. The partner could confirm a new receipt after a decline. The assigned courier saw a charge matching the partner’s credit. A second handoff in the opposite direction brought both balances to zero. The unrelated courier saw no receipts. The partner received no shopper details through the ledger.

A separate rolled-back check verified duplicate confirmation billing was blocked, completed receipts could not be decided again, and the shopper could not read the ledger. Balance summaries cover the confirmed receipts loaded into each dashboard.

## Release gates still open
Real email signup and confirmation, password recovery, session expiry, cross-browser and physical-device tests, retailer and pending-business isolation, anonymous access tests, administrator onboarding, privacy and retention review, German translation, dependency review, and deployment approval. SQL role simulation is not an end-to-end authentication test. No real carrier integration. Do not use customer data.
