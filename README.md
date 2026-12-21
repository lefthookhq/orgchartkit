# OrgChartKit

See who does what and who has time.

## Working prototype

Use `previewAssignment(team, memberId, hours)` to preview one week of staffing. Each member has an id, capacity and committed hours. Negative remaining hours indicate a conflict.

Run `node --test` on Node.js 22 or later. No account, network connection or dependency installation is required. [The examples](test/core.test.mjs) exercise the exported operation in [the module](src/index.mjs).

This early implementation is a standalone logic module. An application embedding it supplies the interface, storage and access controls. Use synthetic examples in contributions. Distribution terms are pending review.
