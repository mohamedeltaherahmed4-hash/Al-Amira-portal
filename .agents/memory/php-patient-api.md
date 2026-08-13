---
name: Existing PHP patient API
description: The patient portal depends on a pre-existing action-based PHP API rather than the workspace API server.
---

The patient app must call the clinic's supplied PHP API directly and treat its payloads as runtime data. It must not create a parallel backend, invent actions, or replace missing contact values with placeholders that look real.

**Why:** The clinic's patient and admin systems are separate, and the user explicitly required the existing backend and its confirmed action names to remain unchanged.

**How to apply:** When adding patient features, use only confirmed actions, normalize response envelopes defensively, and show an honest unavailable/error state when the API does not return a value.