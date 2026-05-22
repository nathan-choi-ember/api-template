# Specs

Human-authored design docs and in-progress work plans.

Use a spec for any change too big to hold in your head at once — a new service,
a multi-step refactor, anything you might pause and resume. A spec is the
durable memory of *what we are doing and why*, so a future session — a
different person, or an LLM agent — can pick the work up cold.

## Layout

Each spec is a folder named for the work item:

```
specs/<work-item>/
├── PLAN.md          the active plan — status, approach, checklist, decisions
└── discovery/       optional — pre-spec research, notes, data captures
```

`PLAN.md` is a living document. Keep its **Status** line and checklist current
as work lands, so the next session can tell at a glance what is done and what
is next.

Copy [`_template/PLAN.md`](./_template/PLAN.md) to start a new spec.

## Index

- [`_template/`](./_template/PLAN.md) — the skeleton to copy. Not a real work item.
