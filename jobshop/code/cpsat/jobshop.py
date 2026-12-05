import os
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

logs = "./cpsat_test_log"
result_file = f"results_{solver_name}_{version}_{date}.json"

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
    data = load(os.path.join(directory, f"{instance}.json"))
    operations = data["operations"]
    horizon = sum(int(op["duration"]) for op in operations)

    last = {}      # job -> end variable of its latest task
    machines = {}  # machine -> list of intervals

    model = cp_model.CpModel()
    model.name = instance

    for i, op in enumerate(operations):
        job = int(op["job"])
        machine = int(op["machine"])
        duration = int(op["duration"])

        start = model.new_int_var(0, horizon, f"s_{i}")
        end = model.new_int_var(0, horizon, f"e_{i}")
        task = model.new_interval_var(start, duration, end, f"i_{i}")
        #task = model.new_fixed_size_interval_var(start, duration, "")

        if job in last:
            model.add(task.start_expr() >= last[job].end_expr())   # endBeforeStart
        last[job] = task

        machines.setdefault(machine, []).append(task)

    for tasks in machines.values():
        model.add_no_overlap(tasks)

    makespan = model.new_int_var(0, horizon, "makespan")
    model.add_max_equality(makespan, [t.end_expr() for t in last.values()])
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


def finite(value):
    return value if value is not None and math.isfinite(value) else None


def write_results(results):
    tmp = f"{result_file}.tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write("[" + ",\n".join(json.dumps(r) for r in results.values()) + "\n]\n")
    os.replace(tmp, result_file)  # atomic rename


def run_benchmark():
    bks = {r["instance"]: r for r in load(os.path.join(bks_directory, "bks.json"))}
    results = {r["instance"]: r for r in load(result_file)}

    instances = []
    for root, _, files in os.walk(directory):
        for name in files:
            if name.endswith("json"):
                rel = os.path.relpath(os.path.join(root, name), directory)
                instances.append(rel.split(".")[0])
    instances.sort()

    selected = []
    for inst in instances:
        if bks[inst].get("type") == "legacy" or inst.startswith("dct") or inst.startswith("tai_"):
            continue
        if inst in results:
            print(f"Skipping already completed: {inst}")
            continue
        selected.append(inst)
    for inst in selected:
        print(f"{inst},")

    os.makedirs(logs, exist_ok=True)

    for instance in selected:
        print(f"Running {instance}...")
        log_path = os.path.join(logs, f"{instance}.log")
        try:
            model = create_model(instance)
            solver = make_solver()
            solver.parameters.log_search_progress = True
            solver.parameters.log_to_stdout = False

            os.makedirs(os.path.dirname(log_path), exist_ok=True)
            with open(log_path, "w", encoding="utf-8") as fd:
                solver.log_callback = lambda msg, fd=fd: fd.write(msg + "\n")
                status = solver.solve(model)
            has_solution = status in (cp_model.OPTIMAL, cp_model.FEASIBLE)
            lb = finite(solver.best_objective_bound) if status != cp_model.INFEASIBLE else None
            ub = finite(solver.objective_value) if has_solution else None
            lb = int(round(lb)) if lb is not None else None
            ub = int(ub) if ub is not None else None
            time = math.floor(solver.wall_time / 60 + 0.5)  # round half up, like Math.round
        except Exception as ex:
            print(ex)

        results[instance] = {
            "instance": instance,
            "lb": {"value": lb, "date": date, "solver": solver_name,
                "hardware": hardware, "time": time, "certificate": "no"},
            "ub": {"value": ub, "date": date, "solver": solver_name,
                "hardware": hardware, "time": time, "certificate": "no"},
        }
        write_results(results)

        print(f"{instance} {lb} .. {ub} in {time} minutes")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        run_once(sys.argv[1])
    else:
        run_benchmark()
