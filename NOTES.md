# Notes

## Key Decisions

**Fixtures for session handling**  
Used Playwright fixtures to separate guest flows (registration, initial login) from authenticated scenarios. The `global-setup.ts` script creates a test user once and saves the session state — way faster than logging in before every test.

**Centralized price parsing**  
Prices in the demo shop can have different formats depending on locale/currency. I pulled the parsing logic into `utils/price.ts` so I'm not repeating the same regex in every page object.

**Fallback strategy for search**  
The requirement asked for searching "electronics", but the demo shop returns zero results for that term. Instead of failing, the tests verify the empty state first, then fall back to "camera" which actually returns products. This covers both edge cases and happy paths.

## Assumptions

- The Tricentis Demo Web Shop remains publicly accessible and stable enough for automated execution.
- No reliable public coupon code exists; the tests expect a validation message when discounts cannot be applied.
- Catalog search for the literal term "electronics" returns zero products; the suite treats this as an expected edge case and falls back to a secondary query while documenting the empty-state behaviour.

## Known Limitations

- Scenarios depend on catalog data that can change, which may require updates to category names or product availability.
- Coupon coverage cannot confirm a successful discount without a known valid code; the test documents and validates both outcomes.

## Consciously Not Implemented

**Checkout / Payment Flow**

The demo store either requires valid payment credentials or blocks fake transactions. Implementing this path would introduce flakiness without providing additional coverage for the requested scope.

_Considered alternatives:_

- Mocking payment gateway responses — rejected because the demo shop does not expose interceptable API endpoints.
- Stopping at the checkout summary page — partially viable, but offers limited value since it does not exercise the core payment logic.
- Using a sandbox payment provider — not available in this public demo environment.

Given these constraints, the checkout flow was excluded to keep the suite stable and focused on the scenarios explicitly required by the task.
