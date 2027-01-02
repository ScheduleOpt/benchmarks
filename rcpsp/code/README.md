# How to run a benchmark

## Requirements

The benchmark code is provided for
- CPO using the OPL language, driven by JavaScript
- CP-SAT using Python
- OptalCP using JavaScript

The installation of the engines is explained in the [jobshop instructions](https://github.com/ScheduleOpt/benchmarks/blob/main/jobshop/code/README.md).

## Test that everything works

| Engine | Folder | Command |
|---|---|---|
| OptalCP | `rcpsp/code/optalcp` | `node rcpsp.mjs j30_1_1` |
| CP-SAT | `rcpsp/code/cpsat` | `python rcpsp.py j30_1_1` |
| CP Optimizer | `rcpsp/code/cpo` | `node benchmark_js.mjs j30_1_1` |

The engine should solve the instance `j30_1_1` (makespan 43) and show a log. The files are read in `rcpsp/instances/json`, any other instance should work as well.

## Run a benchmark

Run the same command without the name of an instance. It solves all the instances that are not `legacy` in `bks.json`: 1560 instances, up to 10 minutes each. The easy ones take less than a second, expect about 3 days per engine.

- The parameters (time limit, hardware...) are at the beginning of each script
- The results are written after each instance in `results_{engine}_{version}.json`. An interrupted benchmark resumes where it stopped; delete this file to start again
- The logs are in `optalcp_log`, `cpsat_log` or `opl_log`

```json
{
    "instance": "j60_1_1",
    "lb": { "value": 77, "date": "2026-12-31", "solver": "OptalCP", "hardware": "Intel 11th Gen Core i7-1185G7", "time": 1, "certificate": "no" },
    "ub": { "value": 77, "date": "2026-12-31", "solver": "OptalCP", "hardware": "Intel 11th Gen Core i7-1185G7", "time": 1, "certificate": "no" }
}
```

`time` is in minutes, rounded up: 1 means solved in less than a minute.

## Update the data

The scripts in `rcpsp/code/data` only need NodeJS (version 20 or later) and can be run from any folder.

| Script | What it does |
|---|---|
| `convert_instances.mjs <folder>` | converts the PSPLIB `.rcp` files of a folder to `instances/json/*.json` |
| `lower_bounds.mjs` | analytic lower bounds -> `solutions/lb.json` |
| `update_bks.mjs` | adds the results of the engines and the PSPLIB bounds to `solutions/bks.json` |
| `map.mjs` | converts the `.sm` files of the current folder to `.rcp` (used for `j90`) |

### After a benchmark

1. Move the `results_*.json` file to `rcpsp/solutions`, in place of the results of the previous version of the same engine
2. Run `node update_bks.mjs`

### Add the bounds of PSPLIB

1. Download the HRS and LB files from [PSPLIB](https://www.om-db.wi.tum.de/psplib/getdata.php?mode=sm) into `rcpsp/solutions/psplib`, with the names `j60hrs.sm`, `j60lb.sm`, `j120hrs.sm`, `j120lb.sm`
2. Run `node update_bks.mjs --dry-run` to see what would change, then without `--dry-run`
3. Delete the `.sm` files, their bounds are now in `bks.json`. This was done for `j90`

The bounds that contradict each other are reported and not used.
