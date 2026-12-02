using CP;

// Usage:  oplrun jobshop.mod -D i=ft06
// Reads ../../instances/json/<i>.json and solves it with CP Optimizer.
string i = ...;

tuple Op {
  int id;
  int machine;
  int duration;
  int prev;      // id of the previous operation of the same job, -1 if first
};

{Op}  Ops     = {};
{int} LastOps = {};   // last operation of every job

// ---------------------------------------------------------------------------
// Data loading: every operation sits on its own line of the JSON file
// ---------------------------------------------------------------------------
execute LOAD_INSTANCE {
  var folderPath = "../../instances/json";

  function extractInt(line, key) {
    var pattern = "\"" + key + "\":";
    var idx = line.indexOf(pattern);
    if (idx < 0) return -1;
    var start = idx + pattern.length;
    var numStr = "";
    while (start < line.length) {
      var ch = line.charAt(start);
      if (ch >= "0" && ch <= "9") {
        numStr += ch;
      } else if (numStr.length > 0) {
        break;
      }
      start++;
    }
    if (numStr.length == 0) return -1;
    return parseInt(numStr, 10);
  }

  var path = folderPath + "/" + i + ".json";
  var inputFile = new IloOplInputFile(path);
  if (!inputFile.exists) {
    writeln("ERROR: file not found: " + path);
  } else {
    writeln("Loading " + path);
    var lastByJob = new Array();
    var maxJob = -1;
    var nOps = 0;

    while (!inputFile.eof) {
      var line = inputFile.readline();
      if (!line) continue;
      if (line.indexOf("\"operation\":") >= 0 && line.indexOf("\"duration\":") >= 0) {
        var opId    = extractInt(line, "operation");
        var jobId   = extractInt(line, "job");
        var machId  = extractInt(line, "machine");
        var durVal  = extractInt(line, "duration");
        var prev = lastByJob[jobId];
        if (prev == null) prev = -1;
        Ops.add(opId, machId, durVal, prev);
        lastByJob[jobId] = opId;
        if (jobId > maxJob) maxJob = jobId;
        nOps++;
      }
    }
    inputFile.close();

    // Plain integer loop: for-in over an Array also visits methods such as toString
    for (var j = 0; j <= maxJob; j++) {
      if (lastByJob[j] != null) LastOps.add(lastByJob[j]);
    }
    writeln(nOps + " operations, " + (maxJob + 1) + " jobs");
  }
}

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------

{int} Ids      = {o.id | o in Ops};
{int} Machines = {o.machine | o in Ops};

int dur[Ids];
int pred[Ids];
{int} opsOnMachine[Machines];

execute FILL_ARRAYS {
  for (var o in Ops) {
    dur[o.id]  = o.duration;
    pred[o.id] = o.prev;
    opsOnMachine[o.machine].add(o.id);
  }
}

execute CP_PARAMS {
  cp.param.TimeLimit = 600;
  cp.param.LogPeriod = 100000000;
  cp.param.OptimalityTolerance = 0;
  cp.param.RelativeOptimalityTolerance = 0;
}

dvar interval itv[k in Ids] size dur[k];

dexpr int makespan = max(k in LastOps) endOf(itv[k]);

minimize makespan;

subject to {
  forall(k in Ids : pred[k] >= 0) endBeforeStart(itv[pred[k]], itv[k]);
  forall(m in Machines) noOverlap(all(k in opsOnMachine[m]) itv[k]);
}

execute {
  writeln("Instance " + i + ": makespan = " + makespan);
}
