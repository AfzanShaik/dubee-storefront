---
name: dubee-frontend
description: Build, refine, debug or review features in the Dubee Electronics storefront. Use for screenshot feedback, shopping flows, catalogue changes, offers, checkout, accounts, orders, support, analytics and their tests in the dubee-storefront React project.
---

# Dubee frontend

Work from the directory containing [package.json](../../../package.json) with package name `dubee-storefront`. It may be a separate Git repository inside a larger workspace. Check the working tree there and keep changes scoped to the request. Read [AGENTS.md](../../../AGENTS.md) for shopper language and the [source map](../../../src/README.md) for ownership.

Match the requested outcome. For a question or review, reproduce the behaviour and report what the evidence supports. For an implementation request, carry the change through verification. Work with the current tools and session. This workflow does not require a second agent or an external service.

## Turn the request into a checkable change

- Identify the shopper, starting URL, action, expected result and what must stay unchanged. For a screenshot, trace the marked element to the actual component. Reproduce its viewport, quantity, buyer mode and account state before editing.
- For a refinement, name the specific issue and make the smallest coherent adjustment. For a new feature, follow an adjacent journey from entry point to exit. Plan the normal path, the most important failure or empty state and a way back. Ask only about unresolved choices that materially change behaviour.
- Identify the source of truth, every affected display and one counterexample that would disprove the proposed fix. Distinguish examples that need a test fixture from paths a shopper can reproduce under the current rules. Keep the plan proportionate. A wording fix rarely needs a new component.
- When two approaches could work, compare them against the same shopper outcome, accessibility, state changes and test coverage. Prefer the one that fits existing behaviour with less new state. Document a consequential assumption where a future contributor will look for it.

## Choose the relevant guide

| Change | Read and check |
| --- | --- |
| Navigation, search, sign-in, account, support or orders | [Storefront](../../../src/README.md) covers route precedence, browser state and shared UI. Check direct links and return navigation. |
| Product, category, gallery, recommendation or launch | [Catalogue and images](../../../docs/catalogue/README.md) covers handles, sample records, asset treatment and discovery. |
| Pricing, offers, estimates or checkout | [Pricing](../../../docs/pricing/README.md) covers eligibility, caps, quantities and totals. Work through an example by hand before changing the calculation. |
| Console, reporting or CSV | [Analytics](../../../src/admin/README.md) covers independent demo data, date ranges and aggregation. Preserve the direct-only entry point. |
| Tests and local preview | [Verification](../../../tests/README.md) maps each journey to focused checks and the full test commands. |

## Design for a shopper

1. Establish the main action, the information needed to decide and where secondary details belong. Reuse the closest Dubee pattern, the existing type scale, icons, spacing and focus behaviour. Use one clear primary action at each decision point.
2. Translate rough wording into short Indian English. State the result of an action. Distinguish a sample, a downloaded draft and a completed transaction. Keep eligibility and units next to the amount they qualify.
3. Check the affected states at phone and desktop widths. Consider a long product name, a large INR total, narrow touch targets, an open keyboard or drawer and the visible space left by sticky controls. Keep product colours accurate against the background.
4. Keep the three purchase paths distinct. Shoppers use the retail cart, businesses build a bulk estimate and institutions request an unpriced quotation. Inspect secondary surfaces such as search suggestions, downloads and order details when a rule crosses screens.

## Implement and verify

- For behaviour changes, write the smallest failing test that demonstrates the missing result. Use a pure Vitest case for a rule and a Playwright journey for interactions. Check that the failure is relevant, implement the change and rerun it. For purely visual changes compare actual renders and test any measurable regression, such as an obscured control.
- Use existing state, URL helpers and business functions. Keep arithmetic out of display components. Prefer local changes over extra dependencies or a new abstraction. Keep the preview fictional unless the user asks for a live integration.
- Run the focused checks in the [test guide](../../../tests/README.md) and read the actual results. If a check fails, isolate the first wrong value or state transition before changing the implementation. Preserve the original expectation unless the requested behaviour changes it.

## Review the change from a fresh starting point

- Try to break your own result. For example, increase the quantity until another payment option wins, sign out and use Back, or switch to Institutions after reloading a filtered URL. Choose the challenge that matches the task.
- Inspect the rendered change at the reported size and a contrasting size. Check relevant keyboard, focus, reduced-motion and touch behaviour. Resolve clipping, misleading copy, stale state and console errors. Recheck after each correction.
- Follow a changed value from input to display. For a pricing mismatch, start with one product, identical quantity, default payment and free delivery. Recheck after changing just one variable. For an audience change, inspect both stored state and query parameters.
- Check the diff against the intended scope. Remove accidental changes from your own work and preserve unrelated edits. Update the closest guide when a route, rule or command changes. Run the appropriate broader suite against the final files and verify what will ship in `dist/`.

Report the outcome, how to try it, evidence from checks and any unverified assumptions. Distinguish local, committed and published work. Follow the user's current authorisation for commits and deployments. The skill itself grants none.
