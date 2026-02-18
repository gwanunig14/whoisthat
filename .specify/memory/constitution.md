# whoisthat Constitution

## Core Principles

### I. Static-First Delivery

The app MUST be deployable as static files only (HTML, CSS, JS, and assets) with no required backend runtime.

### II. Standards-Based Web Stack

The app MUST use standard browser technologies and run in modern evergreen browsers without proprietary platform dependencies.

### III. Accessibility Baseline

All user-facing pages MUST use semantic HTML, keyboard-accessible interactions, and sufficient text contrast.

### IV. Performance Baseline

Pages SHOULD load quickly over normal networks by keeping JavaScript, images, and fonts minimal; avoid unnecessary dependencies.

### V. Simplicity Over Complexity

Implement the smallest solution that satisfies requirements; avoid adding framework, build, or architecture complexity unless clearly needed.

## Technical Constraints

- Output is static-host compatible (e.g., GitHub Pages, Netlify static, S3 static hosting).
- No server-side rendering requirement and no required database dependency.
- Environment-specific behavior must be optional and must not block local static preview.

## Development Workflow

- Changes must keep the app runnable as static content.
- Validate in a browser before merge.
- Keep documentation for setup and run instructions current.

## Governance

This constitution is the baseline standard for architecture and delivery decisions in this project. Any exception must be documented in the related plan or PR with a short rationale. Amendments require maintainer approval.

**Version**: 1.0.0 | **Ratified**: 2026-02-18 | **Last Amended**: 2026-02-18
