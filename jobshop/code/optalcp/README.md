# How to run OptalCP benchmark

## Requirements

- OptalCP (https:///optalcp.com)
- NodeJS (https://nodejs.org) or bun (https://bun.sh/)

## Instructions

### jobshop.mjs

The file `jobshop.mjs` contains all what is needed for the benchmark
- OptalCP model for the (reentrant) jobshop problem
- loop that reads the instances in json format
- generation of results_optalcp_{version}_{date}.json

The parameters to be adjusted are
```js
const params = {  
    // Default parameters are usually fine, but if you want to change some parameters
    // You shouldn't need to change any other parameters than these
    timeLimit: 600,
    //logLevel: 0,
    //preset : "Default", // "Large" 
    //lnsMode : "Robust", // "Focused"
    //noOverlapPropagationLevel : 4, 
    //cumulPropagationLevel: 3,
    //integralPropagationLevel : 2,
    //positionPropagationLevel : 2,
    //reservoirPropagationLevel: 2,
    //usePrecedenceEnergy : 1, 
    //fdsDualStrategy : "Split", // "Minimum", "Random"
    //workers: [{ searchType  : "LNS"}, { searchType  : "LNS"}, { searchType  : "LNS"}, { searchType  : "FDSDual" }] 
}
```
you can control which instances are ran (using information from `bks.json`) by adjusting this filter

```js
    const instances = fs.readdirSync(directory, { recursive : true })
        .filter(v => v.endsWith("json"))
        .map(v => v.split(".")[0])
        .filter(v => bks.get(v).type != "legacy")
        .filter(v => { if (results.has(v)) { console.log(`Skipping already completed: ${v}`) ; return false } else return true })
```

### results.json

The benchmark script creates a file `results_optalcp_{version}_{date}` and for each problem solved an entry of the form

```json
{
    "instance" : "abz5",
    "lb" : {
        "value":1234,
        "date":"2026-06-21",
        "solver":"OptalCP",
        "hardware":"Intel 11th Gen Core i7-1185G7",
        "time":1,
        "certificate":"no"
    },
    "ub" : {
        "value":1234,
        "date":"2026-06-21",
        "solver":"OptalCP",
        "hardware":"Intel 11th Gen Core i7-1185G7",
        "time":1,
        "certificate":"no"
    }
}
```

### logs

Logs are written into `./optalcp_log/{instance}.log`

It is the usual log of OptalCP

```log
────────────────────────────────────────────────────────────────────────────────
                               OptalCP [Academic]
                          Version 2026.11.0 (Windows)
             CPU: Intel 11th Gen Core i7-1185G7 (4 physical cores)
────────────────────────────────────────────────────────────────────────────────
Input parse time: 00:00
Input: abz7
   0 integer variables, 300 interval variables, 295 constraints, 82.3kB
   00:00 Presolving..
Presolved:
   0 integer variables, 300 interval variables, 295 constraints, 69.5kB
   nbWorkers = 4                           (auto: 4 physical cores)
   preset = Default                        (auto: < 100,000 variables)
   logPeriod = 100000 seconds
   timeLimit = 600 seconds
   noOverlapPropagationLevel = 4           (preset: Default)
   noOverlapTransitionPropagationLevel = 4 (preset: Default)
   cumulPropagationLevel = 3               (preset: Default)
   lnsMode = Robust                        (preset: Default)
   Workers 0-1: searchType = LNS
      Worker 2: searchType = FDS
      Worker 3: searchType = FDSDual
   00:00 Presolve complete, starting search.
────────────────────────────────────────────────────────────────────────────────
   00:00 ↑ Lower bound 410 Worker 0
   00:00 ↑ Lower bound 411 Worker 0
   00:00 ↑ Lower bound 413 Worker 0
   00:00 ↑ Lower bound 416 Worker 0
   00:00 ↑ Lower bound 421 Worker 0
   00:00 ↑ Lower bound 430 Worker 0
   00:00 ↑ Lower bound 447 Worker 0
   00:00 ↑ Lower bound 480 Worker 0
   00:00 ↑ Lower bound 545 Worker 0
   00:00 ↑ Lower bound 609 Worker 0
   00:00 ↑ Lower bound 641 Worker 0
   00:00 ↑ Lower bound 649 Worker 0
   00:00 ↑ Lower bound 651 Worker 0
   00:00 ↓ Solution 765 Worker 1: LNS
   00:00 ↓ Solution 764 Worker 0: LNS
   00:00 ↓ Solution 763 Worker 0: LNS
   00:00 ↓ Solution 751 Worker 1: LNS
```