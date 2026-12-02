using CP;

int N = ...;
int M = ...;
string instanceName = ...;

range ops = 0..N-1;
range machines = 0..M-1;

int dur[ops]  = ...;
int pred[ops] = ...;
{int} lastOps = ...;
{int} opsOnMachine[machines] = ...;

dvar interval itv[i in ops] size dur[i];

minimize max(i in lastOps) endOf(itv[i]);

subject to {
  forall(i in ops : pred[i] >= 0) endBeforeStart(itv[pred[i]], itv[i]);
  forall(m in machines) noOverlap(all(i in opsOnMachine[m]) itv[i]);
}

main {
  thisOplModel.generate();

  cp.param.TimeLimit = 600;
  cp.param.LogPeriod = 100000000;
  cp.param.OptimalityTolerance = 0;
  cp.param.RelativeOptimalityTolerance = 0;

  var ok = cp.solve();

  var ub = "null";
  if (ok) ub = "" + cp.getObjValue();
  var lb = "" + cp.getObjBound();

  var timeMin = "" + Math.round(cp.info.SolveTime / 60);

  var meta = ",\"date\":\"2026-11-28\"" +
             ",\"time\":" + timeMin +
             ",\"solver\":\"CP Optimizer\"" +
             ",\"hardware\":\"Intel 11th Gen Core i7-1185G7\"" +
             ",\"certificate\":\"no\"}";

  var f = new IloOplOutputFile("results_CPO_22_2.txt", true);
  f.writeln("{\"instance\":\"" + thisOplModel.instanceName + "\"" +
            ",\"lb\":{\"value\":" + lb + meta +
            ",\"ub\":{\"value\":" + ub + meta + "}");
  f.close();
}