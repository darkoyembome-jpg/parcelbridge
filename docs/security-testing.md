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

## Release gates still open
Real email signup and confirmation, password recovery, session expiry, cross-browser and physical-device tests, retailer and pending-business isolation, anonymous access tests, administrator onboarding, privacy and retention review, German translation, dependency review, and deployment approval. SQL role simulation is not an end-to-end authentication test. No real carrier integration. Do not use customer data.
