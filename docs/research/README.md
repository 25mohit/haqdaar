# Scheme research notes

One note per scheme, written during the build. Each records the government pages
actually fetched, the values taken from them, and — as importantly — the rows that
could **not** be verified from an official source, with what was tried.

These are the provenance behind every rule in `lib/rules/`. The rule files cite the
URLs; these notes show the working, including the conflicts between state sources and
how they were resolved.

`apy.md` is retained although Atal Pension Yojana is **not** encoded: its maximum
joining age is 40, so it is not an entitlement for this tool's audience. The note
records why it was dropped.

A note's "Unverified values seen on non-government sources" section is quarantined by
design. Nothing from it may be encoded.
