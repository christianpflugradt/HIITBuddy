# Workout setup links

A setup link is an HIITBuddy page URL whose `config` query parameter contains
unpadded Base64url encoding of UTF-8 JSON. The payload is readable by anyone
with the URL and contains the names entered by the host. It contains setup data
only. An exercise illustration is identified by its bundled icon ID, which can
be `auto`. Live countdowns, session progress and raw illustration markup are
excluded.

The [structural schema](workout-setup.schema.json) describes the JSON emitted
for version 1. These semantic rules also apply.

- Person IDs are unique within the roster. Exercise IDs are unique within the
  catalog. The ordered selection contains distinct IDs from that catalog.
  `selectedExerciseIds` controls selection and its order. The per-exercise
  `selected` flag is normalized from the list on import.
- IDs are data and must remain inert when used by browser interactions.
  Names are trimmed on import and limited to 40 characters for people and 48
  for exercises. The optional `ui.theme` value can be round-tripped as display
  metadata.
- If a structurally valid setup refers to an icon absent from the current
  catalog, the app imports the setup with Auto for that exercise and
  preserves its other settings.
- For older version 1 links, omitted or null `getReadySeconds` is interpreted
  as 30 seconds. A value outside the round-break range or off its 30-second
  steps invalidates the whole payload. Other versions are unsupported.
- The presence of the parameter opens the first setup step. If decoding or
  validation fails, the default setup replaces the entire imported setup.
  Import never starts a workout. Eligibility to start is checked independently,
  so a link can carry an incomplete setup and the host can finish editing it.
