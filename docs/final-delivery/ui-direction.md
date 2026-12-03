# DineQ Final — bounded visual direction (FINAL-04 / #135)

Status: v0.1 (2026-12-03). Approved by the student before implementation. Scope is presentation only: CSS and non-behavioural markup. No API, route, permission, field or business-rule change.

## 1. Decisions

1. **Stack:** keep React/Vite and plain CSS. No new dependency.
2. **Design tokens:** colours, spacing and type sizes become CSS variables in `client/src/style.css`, used by every screen.
3. **Status badges:** WAITING, CALLED, COMPLETED, CANCELLED and NO_SHOW each get a distinct colour **and** keep their text label. Colour is never the only signal. Text/background contrast is at least 4.5:1.
4. **Cards and tables:** queue/ticket cards get a clearer hierarchy; summary and history content stays readable at 360 px width without horizontal page scroll.
5. **State messages:** loading, empty, error and success messages share one visual pattern on every screen (AC-75). Existing `role` attributes stay.
6. **Keyboard:** the visible focus ring stays on every interactive control; dialogs keep focus-in, Escape and focus-return behaviour (AC-74).
7. **Responsive checks:** 360 px, 768 px and 1080 px and wider.

## 2. Out of scope

- New features, fields, routes or API changes.
- Changing existing `data-testid`, labels or roles. If one must change, the change and reason are recorded in the PR and the test is not weakened.
- Dark mode, animations, icon or font libraries.

## 3. Verification

- Existing API and Playwright suites pass with unchanged assertions.
- AC-75: screen x state matrix with captures. AC-74: manual keyboard checklist with real results from a person.

## Revision History

| Version | Date | Change |
| :---- | :---- | :---- |
| v0.1 | 2026-12-03 | Create the bounded visual direction for FINAL-04 before implementation |
