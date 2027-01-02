using CP;

// Solves one instance and shows the log. The .dat file is made by benchmark_js.mjs
//   node benchmark_js.mjs j30_1_1
//
// Also used by the benchmark, which reads the line starting with RESULT

int N = ...;      // operations
int R = ...;      // resources

range ops = 0..N-1;
range resources = 0..R-1;

tuple Precedence {
  int before;
  int after;
};

int timeLimit = ...;
int dur[ops] = ...;
int demand[ops][resources] = ...;
int capacity[resources] = ...;
{Precedence} precedences = ...;

dvar interval itv[i in ops] size dur[i];

cumulFunction usage[r in resources] = sum(i in ops : demand[i][r] > 0) pulse(itv[i], demand[i][r]);

minimize max(i in ops) endOf(itv[i]);

subject to {
  forall(p in precedences) endBeforeStart(itv[p.before], itv[p.after]);
  forall(r in resources) usage[r] <= capacity[r];
}

main {
  thisOplModel.generate();

  cp.param.TimeLimit = thisOplModel.timeLimit;
  cp.param.LogPeriod = 100000000;
  cp.param.OptimalityTolerance = 0;
  cp.param.RelativeOptimalityTolerance = 0;

  var ok = cp.solve();

  var ub = "null";
  if (ok) ub = "" + cp.getObjValue();
  var lb = "" + cp.getObjBound();
  // CP Optimizer 22.1 sometimes proves optimality without updating the lower bound
  if (cp.status == 2) lb = ub;

  writeln("RESULT " + lb + " " + ub + " " + cp.info.SolveTime);
}
