# OrgChartKit

Explore reporting lines for people and AI agents, find the human responsible for a decision, and preview a weekly assignment without saving changes.

## Run locally

With Node.js 22 or later, run these commands from the extracted source directory. No package installation, account, API key or database is needed.

```sh
node --test
node example/serve.mjs
```

Open [the local directory](http://127.0.0.1:4793/). Stop the server with Ctrl+C. The example server binds to loopback and serves only the example's assets.

1. Select Elena Ruiz. Try adding 8 hours. Her 6 hours of remaining capacity become a 2-hour conflict.
2. Search for checker. Inspect the authority limits and follow the reporting link back to Elena.
3. Download **Sample JSON**, edit a copy and choose **Open team file**. The example reads it in the current tab. **Reset demo** restores the synthetic roster.

## Supply a team

A team has a stable string `id` and a `members` array. The example accepts 1–200 members in a JSON file up to 500,000 bytes. See [the sample](example/sample.mjs) for the full six-member directory.

| Field | Meaning |
| --- | --- |
| id | Unique stable string within this team. Keep it independent of names, deployments and versions. |
| name, role | Nonempty display strings. Roles can repeat. |
| kind | `human` or `agent`. |
| managerId | A member ID. Omit or use null for a human with no listed manager. Multiple roots are allowed. |
| responsibility, limit | Optional text describing duties and limits. |
| capacity, committed | Optional pair of weekly hours for humans, each between 0 and 168. Omit both for unknown allocations. |

Managers can appear after their reports. The directory rejects cycles, missing managers and agents without a human escalation path. Hours describe one supplied week. There is no calendar sync or multiweek scheduling.

## Embed

```js
import { createDirectory } from './src/index.mjs'
import { mountChart } from './ui/chart.mjs'
import { sample } from './example/sample.mjs'

const team = createDirectory(sample)
const reviewer = team.escalate('proof-bot')
const preview = team.preview(reviewer.id, 8)
const unmount = mountChart(document.querySelector('#team'), team.members)
// Call unmount() when the containing view closes.
```

Include `ui/chart.css` in the page. The immutable directory exposes `roots`, `get(id)`, `reports(id)` and `ancestors(id)`. The original `previewAssignment(team, memberId, proposedHours)` also works independently on an array of staffing rows. See [types](src/index.d.mts).

## Host responsibilities

Pass only rows and fields the viewer may see. Search is local and the entire supplied roster is visible to the browser. Enforce authentication, tenant isolation, permissions, revocation and approvals on the host. A reporting relationship grants no access. A preview never schedules work. This sample has no write API.

## Compatibility and license

Version 0.1.0 preserves the previewAssignment API from 0.0.1-preview.0. Directory and chart exports are additive. The chart requires a modern browser with ES modules and CSS container queries. The core runs without a DOM. This source distribution keeps npm publishing disabled.

[MIT license](LICENSE)
