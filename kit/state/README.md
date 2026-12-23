# Public view state v1

WoodBlock #8 and Tools #48 can opt in together after the shared module is published. Keep kit/v1/tool.js for section navigation and the current standalone URL. No change to the v1 manifest is required. Use the same audited schema in both peers. Tools defines the public vocabulary, defaults, combinations, validation against available data and any migration. The shell uses a registered local copy for each supported section. A message cannot register a schema.

Example for a synthetic sample tool

```js
import {publicState, shellState, childState} from '/design-system/kit/state/v1.js'
const codec = publicState({view:['harbor','marine'], time:'time'})
const config = {tool:'sample', path:'home', codec}
```

On the shell, resolve the registered route and exact iframe before connecting. Read the raw substring after the first question mark in the hash. Reject invalid links before loading the view and offer the plain section instead.

```js
const shell = shellState({...config, frame, initial:query,
  commit(next, mode) {
    const hash = '#/sample' + (next ? '?' + next : '')
    history[mode + 'State']({...history.state, hash}, '', hash)
  }
})
// In the router's popstate handler for this same tool and section
shell.restore(queryFromCurrentHash())
```

On the child, connect once the screen can render. The application handles direct standalone links with the same codec. Send complete views on user input only.

```js
const child = childState({...config, render(view) { drawPublicView(view) }})
// A deliberate saved view selection
child?.change({view:'marine', time:'now'}, 'push')
// A settled scrub position
child?.change({view:'marine', time:'2026-12-23T19:00:00Z'}, 'replace')
```

## Wire format

Use a canonical URLSearchParams string, sorted by field name, at most 512 ASCII characters after encoding. Each field appears once. Empty means defaults. Fields and enumerated values are lowercase slugs up to 40 characters. The reserved schema rule 'time' accepts 'now' or a valid UTC second ending in Z. Never turn 'now' into a fixed timestamp during sharing. Example fragment: `#/sample?time=2026-12-23T19%3A00%3A00Z&view=marine`. Never include arbitrary text, coordinates from a device, credentials, reports or preferences. Add public fields only by joint review. Incompatible revisions get a new module path and capability.

Each same-origin postMessage carries exactly version 1, capability public-state-v1, tool, path and type plus the fields below. Check the active source window and exact registered section on both ends. The shell owns history.

| Message | Additional fields | Effect |
| --- | --- | --- |
| state.probe | none | Shell invites an already loaded child. |
| state.ready | none | Child advertises capability at startup or after probe. |
| state.apply | request, query | Shell hydrates, restores or confirms a write using a new UUID. |
| state.ack | request | Child confirms synchronous rendering without writing history. |
| state.change | request, query, mode | User proposes a push or replace against the acknowledged UUID. Shell commits once, then sends state.apply. |

Call close() on section changes, iframe disposal and tool switches. Discard old handles. A stale request, invalid envelope or unsupported peer cannot write history. Null from the codec means rejection. False from restore or change means no submission. Coalesce rapid input locally and retry once hydrated. Callbacks are synchronous. Return false from commit if the write failed, so the previous query is applied. Return false from render to withhold acknowledgement when a view cannot load. The shell can retry restore. Keep standalone and section links available whenever shell.ready() is false, including a slow handshake or older peer. Never block v1 startup on this capability. Handle optional module load failure with the same fallback.

Run python3 tests/kit.py to exercise the shell and child fixtures in Chrome.
