# GST desk

A calm, simple GST billing desk for three separate businesses:

- **Mines** – sales invoices, delivery challans (with mining transit challan and e-way bill numbers), stock mined and sold, and royalty / freight GST under reverse charge.
- **Crushing** – sales and purchases, boulders received, crushed and produced, challans and invoices.
- **Contracting** – work orders, RA bills, purchases, 2% GST TDS and income-tax TDS on government work.

Each business shows its own GST to pay for the month (output tax, RCM, input credit set-off, interest and late fee), due dates for GSTR-1, GSTR-3B, PMT-06 and GSTR-9, and PDF invoices and challans.

## Open it

Live page: https://warlock-dev.github.io/gst-desk/

This copy keeps entries in the browser where they are typed. Use **Settings › Download backup** now and then.
The full version inside Claude saves online, lets staff (Prakash, Sonu…) add entries under their name and shows the owner a log of who changed what.

## Files

- `index.html` – the whole app (one file, no build step).

GST rates and due dates were checked in December 2026. Confirm big decisions with your CA.

## Save online with Firebase (optional)

1. In the [Firebase console](https://console.firebase.google.com) create a project, add a **Web app**, and copy its config into `firebase-config.js`. Put the owner's and staff's Google emails there too.
2. **Authentication › Sign-in method**: turn on **Google**. **Authentication › Settings › Authorized domains**: add `warlock-dev.github.io`.
3. **Firestore Database**: create a database, open **Rules**, paste `firestore.rules` (with the same emails) and publish.

Everyone signs in once with Google on each device. The owner sees everything and the staff log without being asked for a name; staff pick their name before each change.
