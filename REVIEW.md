# GST desk: the honest review (December 2026)

A blunt look at what was wrong, what changed in this round, and what is still worth doing.

## What was wrong

**Accounting holes**

1. **No credit notes.** The only way to fix a sale was to cancel or delete the whole invoice. Goods returned, a rate cut after billing, short supply: none of it could be recorded, and GSTR-1's credit-note table (CDNR) was missing entirely. This is the biggest gap a GST app can have.
2. **No party ledger.** "To collect" was a single number. You couldn't see who owes what, how late each bill is, or send a party their statement. Every accountant's first question ("how old are the dues?") had no answer.
3. **Receipts were typed in by hand, with nothing to check them against.** There was no link at all to the bank, which is where every receipt actually shows up.
4. **The help page says "cancel, don't delete", but every invoice had a red Delete button**, even after its GSTR-1 was filed. Deleting a filed invoice leaves a gap in the series and a mismatch with the portal.

**Bugs**

5. **The owner's activity log was thrown away on every reload** in the browser-only copy (the GitHub page). `persist()` saved `log: []`, so the "who changed what" screen looked fine until you refreshed, then went blank.
6. **When Firebase sign-in was on, staff were still asked to type a name**, even though the app already knew their Google account. A typed name is a guess; the sign-in is proof.

**Risk and usability**

7. **Everything lives in one browser, and nothing nudged you to back up.** One "clear browsing data" and the year's books are gone.
8. **Clickable rows couldn't be reached by keyboard** (no focus, Enter did nothing).
9. Clicking outside an open invoice form closes it and loses what you typed. *(Not changed: the fix is an auto-saved draft, listed below.)*
10. One 200 KB file with no tests. Every change is a risk. *(Not changed in this round.)*

## What changed

### GST desk
- **Credit notes**: open an invoice and press **Credit note**. They have their own number series (`CN/2026-27/001`), a reason, and print and download as a proper CREDIT NOTE with the invoice they reduce. They lower the GST to pay, the HSN summary and B2B/B2C totals, and the balance the party owes. The app warns if a credit note is dated after 30 November of the next year (section 34), and refuses one bigger than the invoice.
- **To collect** (new screen): unpaid bills by party, bucketed into not due, 1–30, 31–60, 61–90 and over 90 days late. Click a party to see its **statement** (bills, credit notes, payments, running balance) and download it to send.
- **Delete guard**: an invoice in a period whose GSTR-1 is marked done can't be deleted (cancel it or make a credit note), and an invoice with a live credit note can't be deleted either.
- Activity log now survives reloads in the browser-only copy (last 400 changes).
- With Firebase sign-in, staff changes are logged under their Google name automatically.
- Backup reminder banner when you are on browser-only saving and haven't backed up in 7 days. The backup button clears it.
- Rows open with Enter from the keyboard.

### Bank analyser (new)
Open it from the business picker or the sidebar. Drop in PDF (SBI and most net-banking PDFs, password-protected ones too), Excel or CSV statements. Everything is read **inside the browser**: no file leaves the device.

- **Merges overlapping statements** and skips repeats, and **warns when the bank cut a statement short** (SBI caps a download at 299 entries) and which dates are still missing.
- **Party-wise**: pulls the other side's name out of SBI, NEFT, RTGS, IMPS, UPI and cheque narrations, and joins names the bank chopped short ("REDDYS MEDICARE LABORA…") or misspelled. "Same as" and Rename fix the rest.
- **Heads**: every entry goes under one of 24 heads (govt bill receipts, material purchases, diesel, sub-contractors, salary, EMD, bank interest, GST, TDS, drawings, own-account transfers…). Set a head for a party once and all its entries follow.
- **Accountant checks**: TDS likely missed (194C contractors, 194J fees, 194I rent, 194Q purchases), money-in that the tax officer could call unexplained (section 68), big payments to individuals with no head, partners' money, cash withdrawals against the 194N and 40A(3) limits, cash deposits against 269ST, overdraft beyond the limit, cheque returns, possible double payments, gaps in statements, and receipts larger than the GST invoices for the year.
- **EMD & deposits**: tender EMD paid through e-procurement (JAP-IT) matched to its refund by the bank's reference number. Shows what is still with departments and the tender fees that were kept back (an expense, not an asset).
- **Interest check**: recomputes overdraft interest from each day's balance at the account's rate, next to what the bank charged.
- **Match bills**: bank receipts that equal an unpaid invoice (or the expected amount after GST TDS, IT TDS and retention) can be recorded as paid in one click. Also shows billed versus received for each party.
- Downloads: entries, party list, party ledger and head-wise summary as CSV.

## Next, in order of value
1. **Auto-saved drafts** for the invoice, challan and purchase forms, so a stray click or a closed tab loses nothing.
2. **GSTR-2B upload and match** against purchase bills, and ITC that is blocked under section 17(5).
3. **Purchase bills with more than one GST rate**, and debit notes.
4. **Bank to purchases**: match bank payments to purchase bills and mark them paid (this stops the 180-day ITC reversal alerts on its own).
5. **Tally export** (vouchers XML) of the bank entries with their heads and parties.
6. Split the single file into modules and add tests for the GST maths and the statement reader.
