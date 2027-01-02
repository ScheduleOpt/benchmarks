import os
import re
import sys
import json
import math
from datetime import datetime

import ortools
from ortools.sat.python import cp_model

directory = "../../instances/json"
bks_directory = "../../solutions"

solver_name = "CP-SAT"
version = ortools.__version__
date = datetime.now().strftime("%Y-%m-%d")
hardware = "Intel 11th Gen Core i7-1185G7"

logs = "./cpsat_log"
# no date in the name, so that an interrupted benchmark can be resumed another day
result_file = f"results_{solver_name}_{version}.json"

params = {
    # Default parameters are usually fine, but you can change some here
    "max_time_in_seconds": 600,
    # "num_workers": 8,
    # "linearization_level": 1,
    # "search_branching": cp_model.AUTOMATIC_SEARCH,
}


def load(file):
    """Load a JSON file, returning [] if it does not exist."""
    try:
        with open(file, "r", encoding="utf-8") as f:
            return json.loads(f.read().strip())
    except FileNotFoundError:
        return []


def create_model(instance):
    with open(os.path.join(directory, f"{instance}.json"), "r", encoding="utf-8") as f:
        data = json.load(f)
    operations = data["operations"]
    horizon = sum(op["duration"] for op in operations)

    model = cp_model.CpModel()
    model.name = instance

    tasks = []
    for op in operations:
        i = op["operation"]
        start = model.new_int_var(0, horizon, f"s_{i}")
        tasks.append(model.new_fixed_size_interval_var(start, op["duration"], f"i_{i}"))

    for p in data["precedences"]:
        model.add(tasks[p["after"]].start_expr() >= tasks[p["before"]].end_expr())

    for resource in data["resources"]:
        r = resource["resource"]
        users = [op for op in operations if op["demands"][r] > 0]
        model.add_cumulative(
            [tasks[op["operation"]] for op in users],
            [op["demands"][r] for op in users],
            resource["capacity"],
        )

    makespan = model.new_int_var(0, horizon, "makespan")
    for task in tasks:
        model.add(makespan >= task.end_expr())
    model.minimize(makespan)

    return model


def make_solver():
    solver = cp_model.CpSolver()
    for key, value in params.items():
        setattr(solver.parameters, key, value)
    return solver


def run_once(instance):
    model = create_model(instance)
    solver = make_solver()
    solver.parameters.log_search_progress = True
    solver.solve(model)


def write_results(results):
    tmp = f"{result_file}.tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write("[" + ",\n".join(json.dumps(r) for r in results.values()) + "\n]\n")
    os.replace(tmp, result_file)  # atomic rename


def natural(name):
    return [int(s) if s.isdigit() else s for s in re.split(r"(\d+)", name)]


def solve(instance):
    """Returns the lower bound, the upper bound (None when there is no solution) and the time in minutes."""
    model = create_model(instance)
    solver = make_solver()
    solver.parameters.log_search_progress = True
    solver.parameters.log_to_stdout = False
    with open(os.path.join(logs, f"{instance}.log"), "w", encoding="utf-8") as fd:
        solver.log_callback = lambda msg: fd.write(msg + "\n")
        status = solver.solve(model)
    if status == cp_model.MODEL_INVALID:
        raise ValueError("invalid model")
    has_solution = status in (cp_model.OPTIMAL, cp_model.FEASIBLE)
    # the makespan is an integer, so the bound can be rounded up
    lb = math.ceil(solver.best_objective_bound - 1e-6)
    ub = round(solver.objective_value) if has_solution else None
    # in minutes, rounded up: 1 means solved within a minute
    limit = math.ceil(params["max_time_in_seconds"] / 60)
    time = min(max(1, math.ceil(solver.wall_time / 60)), limit)
    return lb, ub, time


def run_benchmark():
    bks = {r["instance"]: r for r in load(os.path.join(bks_directory, "bks.json"))}
    results = {r["instance"]: r for r in load(result_file)}

    selected = []
    for name in sorted(os.listdir(directory), key=natural):
        instance, extension = os.path.splitext(name)
        if extension != ".json" or bks.get(instance, {}).get("type") == "legacy":
            continue
        if instance in results:
            print(f"Skipping already completed: {instance}")
            continue
        selected.append(instance)

    os.makedirs(logs, exist_ok=True)

    for instance in selected:
        print(f"Running {instance}...")
        try:
            lb, ub, time = solve(instance)
        except Exception as ex:
            # nothing is recorded, the instance will be run again next time
            print(f"{instance} failed: {ex}")
            continue

        info = {"date": date, "solver": solver_name, "hardware": hardware, "time": time, "certificate": "no"}
        results[instance] = {"instance": instance, "lb": {"value": lb, **info}, "ub": {"value": ub, **info}}
        write_results(results)

        print(f"{instance} {lb} .. {ub} in {time} minutes")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        run_once(sys.argv[1])
    else:
        run_benchmark()
