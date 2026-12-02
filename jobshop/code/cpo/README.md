# How to run CPO benchmark

## Requirements

- IBM ILOG CP Optimizer (we use the OPL interface)

## Instructions

There are two ways of running the benchmark
- pure OPL : the controller loop is written in OPLScript (benchmark.mod), it parses the json file line by line, populates the OPL objects and calls the model (jobshop.mod)
    - it is slower
    - logs are written in the console / command window

```
oplrun benchmark.mod
```

- JS-OPL hybrid : the controller loop is written in JavaScript (benchmark_js.mjs), it generates a temporary .dat file that is used by the opl model (jobshop_benchmark_js.mod)
    - it is significantly faster
    - it saves the logs in `./opl_log/{instance}.log`

```
node benchmark_js.mjs
```

### Results

The benchmark script creates a file `results_cpo_{version}_{date}.json` and for each problem solved an entry of the form

```json
{
    "instance" : "abz5",
    "lb" : {
        "value":1234,
        "date":"2026-6-21",
        "solver":"CPO",
        "hardware":"Intel 11th Gen Core i7-1185G7",
        "time": 1,
        "certificate":"no" 
    },
    "ub" : {
        "value":1234,
        "date":"2026-6-21",
        "solver":"CPO",
        "hardware":"Intel 11th Gen Core i7-1185G7",
        "time": 1,
        "certificate":"no"
    }
}
```

