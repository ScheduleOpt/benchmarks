---
layout: default
title: Latest validated upper bounds
permalink: /validated-ub
---

## Latest validated upper bounds

Solutions submitted to [JSPLib](https://jsplib.org) and [FJSPLib](https://fjsplib.org) that improve the best known upper bound. They are checked automatically, and become best known solutions after a review.

<div id="validated-ub">Loading...</div>
<noscript>The list is in <a href="https://github.com/ScheduleOpt/benchmarks/blob/main/submissions/latest.json">latest.json</a>.</noscript>
<script defer src="{{ '/assets/js/validated_ub.js' | relative_url }}"></script>

## Submit solutions

**You can submit solutions for several instances at once**, of both libraries, in a single form.

Use the [new upper bounds form](https://github.com/ScheduleOpt/benchmarks/issues/new?template=upper_bound.yml) (a GitHub account is needed). The answer is posted in the issue after a few minutes. To correct a submission, edit the issue.

### Solution format

A solution is a text with the name of the instance, then each machine followed by the operations it processes, in order. For instance

```
ft06
m0 1 19 15 33 10 28
m1 6 18 30 2 25 16
m2 12 0 7 24 20 35
m3 13 31 3 21 11 29
m4 8 26 17 22 34 5
m5 14 32 9 27 4 23
```

- machines and operations have the numbers used in the JSON files of the instances ([jobshop](https://github.com/ScheduleOpt/benchmarks/tree/main/jobshop/instances/json), [flexible jobshop](https://github.com/ScheduleOpt/benchmarks/tree/main/flexible-jobshop/instances/json)), starting from 0
- all the operations must appear exactly once
- in the flexible jobshop, an operation is assigned to the machine it follows
- line breaks are optional, everything can be on one line

To submit several instances, write them one after the other, each starting with its name

```
ft06 m0 1 19 15 33 10 28 m1 6 18 30 2 25 16 m2 ...
la01 m0 ...
mk01 m0 ...
```

There are no start times and no makespan: each operation starts as early as the order allows, and the makespan is computed from that.

You can check your solutions before submitting them. With [Node.js](https://nodejs.org) (version 20 or later) and a copy of the [repository](https://github.com/ScheduleOpt/benchmarks)

```
node tools/validate_ub.mjs solutions.txt
```
