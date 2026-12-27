---
layout: default
title: Latest validated upper bounds
permalink: /validated-ub
---

## How to submit upper bounds to (F)JSPLib

You can submit improved upper bounds for one or more instances of the [job shop](https://jsplib.org) and [flexible job shop](https://fjsplib.org) benchmarks.

**Submit your solutions using the [upper-bound submission form](https://github.com/ScheduleOpt/benchmarks/issues/new?template=upper_bound.yml).** A GitHub account is required.

The submission process is simple:

1. Prepare your solutions in the format described below.
2. Complete the three fields in the submission form:
   - **Authors:** Enter the names of the contributors, as they should appear in the bibliography.
    - **Code**: Enter the name under which your results should appear in JSPLib's Solver column. This can be the name of a paper, a software engine, an algorithm, an author, or simply a code name of your choice. Use up to 16 uppercase letters (A–Z). The submission system automatically appends the year: for example, `DOFP` becomes `DOFP2026`.
   - **Solutions:** Paste your solutions in the format described below. You can submit several instances at once. For long submissions (over 60,000 characters), attach `.txt` files, either directly or in a `.zip` archive.
3. Submit the form. Your solutions will be checked automatically, and the results will appear in the corresponding GitHub issue after a few minutes.

You can include solutions for several instances from either library in a single submission.
<br/>To correct a submission, simply edit the corresponding issue.

## Solution format

For each instance, start with its name. Then list each machine, followed by the operations processed on that machine, in processing order.

For example, here is a solution for `ft06`:

```text
ft06
m0 1 19 15 33 10 28
m1 6 18 30 2 25 16
m2 12 0 7 24 20 35
m3 13 31 3 21 11 29
m4 8 26 17 22 34 5
m5 14 32 9 27 4 23
```

A few rules to keep in mind:

- Machine and operation IDs must match those in the instance JSON files: [job shop](https://github.com/ScheduleOpt/benchmarks/tree/main/jobshop/instances/json) and [flexible job shop](https://github.com/ScheduleOpt/benchmarks/tree/main/flexible-job-shop/instances/json). IDs start at 0.
- Line breaks are optional: the entire solution can be written on a single line.

To submit several instances, concatenate their solutions, starting each one with its instance name:

```text
ft06 m0 1 19 15 33 10 28 m1 6 18 30 2 25 16 m2 ...
la01 m0 ...
mk01 m0 ...
```

Long solutions can be attached as `.txt` files or as `.zip` archives containing `.txt` files. Attachments are limited to 25 MB each and 150 MB in total after decompression. Archives must not be password-protected.

**You do not need to provide start times or a makespan.** Each operation is scheduled as early as the job and machine orders allow, and the resulting makespan is computed automatically.

## Validate your solutions locally

You can check your solutions before submitting them.

Install [Node.js](https://nodejs.org) (version 20 or later) and obtain a copy of the [benchmark repository](https://github.com/ScheduleOpt/benchmarks).

Run:

```bash
node tools/validate_ub.mjs solutions.txt
```

The validator also accepts `.zip` files containing solution text files.

## Latest submitted upper bounds

The list below shows submitted solutions that improve the best-known upper bounds for instances in (F)JSPLib.

Submissions are checked automatically. After review, accepted solutions become the new best-known solutions.

<div id="validated-ub">Loading...</div>
<noscript>The list is available in [latest.json](https://github.com/ScheduleOpt/benchmarks/blob/main/submissions/latest.json).</noscript>
<script defer src="{{ '/assets/js/validated_ub.js' | relative_url }}"></script>