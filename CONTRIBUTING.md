# Contributing

Start with a small, reproducible layout. Use invented coordinates and generic names. Keep private plans, addresses, photographs and proprietary model exports out of issues and pull requests.

## Local workflow

1. Fork the repository and create a topic branch.
2. Run `npm test` and `npm start` with Node.js 20 or later.
3. Add a regression test for changes to geometry or validation. Keep all stored dimensions in integer millimetres.
4. Check both views, narrow screens, keyboard movement, undo and a JSON round trip. Explain what you verified in the pull request.
5. For visual changes, attach a screenshot of a synthetic room.

Please keep changes focused. Prefer browser standards over new runtime dependencies. Contribute only work you can license under MIT.

## Useful first contributions

- Add a test case for a route that shares a segment with another link.
- Improve screen reader feedback for changes in the selected equipment.
- Propose a JSON example for a user-defined clearance envelope.
