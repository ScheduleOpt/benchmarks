using CP;

tuple Op {
  int id;
  int machine;
  int duration;
  int prev;
};

// Filled in main for each instance, then handed to the model as data
{Op} Ops = {};
{int} lastOps = {};

// Instance names without ".json" extension
{string} JsonFiles = {
  "abz7", "abz8", "abz9",
  "bel00", "bel01", "bel02", "bel03", "bel04", "bel05", "bel06", "bel07", "bel08", "bel09",
  "bel10", "bel11", "bel12", "bel13", "bel14", "bel15", "bel16", "bel17", "bel18", "bel19",
  "dct-long-100-10000-1", "dct-long-100-10000-2", "dct-long-100-10000-3",
  "dct-long-100-100000-1", "dct-long-100-100000-2", "dct-long-100-100000-3",
  "dct-long-1000-10000-1", "dct-long-1000-10000-2", "dct-long-1000-10000-3",
  "dct-long-1000-100000-1", "dct-long-1000-100000-2", "dct-long-1000-100000-3",
  "dct-short-100-10000-1", "dct-short-100-10000-2", "dct-short-100-10000-3",
  "dct-short-100-100000-1", "dct-short-100-100000-2", "dct-short-100-100000-3",
  "dct-short-1000-10000-1", "dct-short-1000-10000-2", "dct-short-1000-10000-3",
  "dct-short-1000-100000-1", "dct-short-1000-100000-2", "dct-short-1000-100000-3",
  "dmu01", "dmu02", "dmu03", "dmu04", "dmu05", "dmu06", "dmu07", "dmu08", "dmu09", "dmu10",
  "dmu11", "dmu12", "dmu13", "dmu14", "dmu15", "dmu16", "dmu17", "dmu18", "dmu19", "dmu20",
  "dmu21", "dmu22", "dmu23", "dmu24", "dmu25", "dmu26", "dmu27", "dmu28", "dmu29", "dmu30",
  "dmu31", "dmu32", "dmu33", "dmu34", "dmu35", "dmu36", "dmu37", "dmu38", "dmu39", "dmu40",
  "dmu41", "dmu42", "dmu43", "dmu44", "dmu45", "dmu46", "dmu47", "dmu48", "dmu49", "dmu50",
  "dmu51", "dmu52", "dmu53", "dmu54", "dmu55", "dmu56", "dmu57", "dmu58", "dmu59", "dmu60",
  "dmu61", "dmu62", "dmu63", "dmu64", "dmu65", "dmu66", "dmu67", "dmu68", "dmu69", "dmu70",
  "dmu71", "dmu72", "dmu73", "dmu74", "dmu75", "dmu76", "dmu77", "dmu78", "dmu79", "dmu80",
  "swv01", "swv02", "swv03", "swv04", "swv05", "swv06", "swv07", "swv08", "swv09", "swv10",
  "swv11", "swv12", "swv13", "swv14", "swv15", "swv16", "swv17", "swv18", "swv19", "swv20",
  "ta11js", "ta12js", "ta13js", "ta14js", "ta15js", "ta16js", "ta17js", "ta18js", "ta19js", "ta20js",
  "ta21js", "ta22js", "ta23js", "ta24js", "ta25js", "ta26js", "ta27js", "ta28js", "ta29js", "ta30js",
  "ta31js", "ta32js", "ta33js", "ta34js", "ta35js", "ta36js", "ta37js", "ta38js", "ta39js", "ta40js",
  "ta41js", "ta42js", "ta43js", "ta44js", "ta45js", "ta46js", "ta47js", "ta48js", "ta49js", "ta50js",
  "tai_1000_1000_1", "tai_1000_1000_10", "tai_1000_1000_2", "tai_1000_1000_3", "tai_1000_1000_4",
  "tai_1000_1000_5", "tai_1000_1000_6", "tai_1000_1000_7", "tai_1000_1000_8", "tai_1000_1000_9",
  "tai_1000_100_1", "tai_1000_100_10", "tai_1000_100_2", "tai_1000_100_3", "tai_1000_100_4",
  "tai_1000_100_5", "tai_1000_100_6", "tai_1000_100_7", "tai_1000_100_8", "tai_1000_100_9",
  "tai_100_1000_1", "tai_100_1000_10", "tai_100_1000_2", "tai_100_1000_3", "tai_100_1000_4",
  "tai_100_1000_5", "tai_100_1000_6", "tai_100_1000_7", "tai_100_1000_8", "tai_100_1000_9",
  "tai_100_100_1", "tai_100_100_10", "tai_100_100_2", "tai_100_100_3", "tai_100_100_4",
  "tai_100_100_5", "tai_100_100_6", "tai_100_100_7", "tai_100_100_8", "tai_100_100_9",
  "yn1", "yn2", "yn3", "yn4"
};

main {
  var folderPath = "../../instances/json";
  var recordsFile = "results_CPO_22_2_0.txt";
  var finalFile = "results_CPO_22_2_0.json";
  var dateStr = "2026-11-28";
  var logFolder = "./temp_opl_log";   // must already exist, OPL cannot create folders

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

  function boundJson(val, tMin, dStr) {
    var v = (val == null || isNaN(val)) ? "null" : ("" + val);
    return "{\"value\":" + v +
           ",\"date\":\"" + dStr + "\"" +
           ",\"time\":" + tMin +
           ",\"solver\":\"CP Optimizer\"" +
           ",\"hardware\":\"Intel 11th Gen Core i7-1185G7\"" +
           ",\"certificate\":\"no\"}";
  }

  // Rebuild the final JSON array from the one-record-per-line file.
  // Called after every instance, so the JSON is always valid, even after a crash.
  function finalize(recFile, outFile) {
    var body = "";
    var first = true;
    var fin = new IloOplInputFile(recFile);
    while (!fin.eof) {
      var ln = fin.readline();
      if (ln) {
        if (!first) body += ",\n";
        body += ln;
        first = false;
      }
    }
    fin.close();
    var fout = new IloOplOutputFile(outFile);
    fout.writeln("[" + body);
    fout.writeln("]");
    fout.close();
  }

  // Fresh run: truncate the records file, then append one record per instance
  var init = new IloOplOutputFile(recordsFile);
  init.close();
  finalize(recordsFile, finalFile);

  var modelSource = new IloOplModelSource("jobshop_benchmark.mod");
  var modelDef = new IloOplModelDefinition(modelSource);

  for (var instName in thisOplModel.JsonFiles) {
    var path = folderPath + "/" + instName + ".json";
    var inputFile = new IloOplInputFile(path);
    if (!inputFile.exists) {
      writeln("Skipping missing file: " + path);
      continue;
    }

    writeln("Running " + instName + "...");

    // Empty the sets left over from the previous instance
    thisOplModel.Ops.clear();
    thisOplModel.lastOps.clear();

    var lastByJob = new Array();
    var nOps = 0;
    var maxId = -1;
    var maxMachine = -1;
    var maxJob = -1;

    while (!inputFile.eof) {
      var line = inputFile.readline();
      if (!line) continue;
      if (line.indexOf("\"operation\":") >= 0 && line.indexOf("\"duration\":") >= 0) {
        var opId = extractInt(line, "operation");
        var jobId = extractInt(line, "job");
        if (jobId > maxJob) maxJob = jobId;
        var machId = extractInt(line, "machine");
        var durVal = extractInt(line, "duration");
        var prev = lastByJob[jobId];
        if (prev == null) prev = -1;
        thisOplModel.Ops.add(opId, machId, durVal, prev);
        lastByJob[jobId] = opId;
        nOps++;
        if (opId > maxId) maxId = opId;
        if (machId > maxMachine) maxMachine = machId;
      }
    }
    inputFile.close();

    // The model indexes by operation id, so ids must be 0..N-1 without gaps
    if (nOps == 0 || maxId + 1 != nOps) {
      writeln("Skipping " + instName + ": operation ids are not 0..N-1 (" + nOps + " ops, max id " + maxId + ")");
      continue;
    }

    // Plain integer loop: for-in over an Array also visits methods such as toString
    for (var j = 0; j <= maxJob; j++) {
      if (lastByJob[j] != null) thisOplModel.lastOps.add(lastByJob[j]);
    }

    var oplData = new IloOplDataElements();
    oplData.N = nOps;
    oplData.M = maxMachine + 1;
    oplData.Ops = thisOplModel.Ops;
    oplData.lastOps = thisOplModel.lastOps;

    var cp = new IloCP();
    cp.param.TimeLimit = 600;
    cp.param.LogPeriod = 100000000;
    cp.param.OptimalityTolerance = 0;
    cp.param.RelativeOptimalityTolerance = 0;

    // Send the CP Optimizer log of this instance to <logFolder>/<instance>.log
    var logFile = new IloOplOutputFile(logFolder + "/" + instName + ".log");
    cp.setOutputStream(logFile);

    var opl = new IloOplModel(modelDef, cp);
    opl.addDataSource(oplData);
    opl.generate();

    var solved = cp.solve();
    var ubVal = solved ? cp.getObjValue() : null;
    var lbVal = solved ? cp.getObjBound() : null;
    var timeMin = Math.round(cp.info.SolveTime / 60);
    logFile.close();

    var rec = "{\"instance\":\"" + instName + "\"" +
              ",\"lb\":" + boundJson(lbVal, timeMin, dateStr) +
              ",\"ub\":" + boundJson(ubVal, timeMin, dateStr) + "}";

    var out = new IloOplOutputFile(recordsFile, true);
    out.writeln(rec);
    out.close();
    finalize(recordsFile, finalFile);

    writeln(instName + ": ub=" + ubVal + " lb=" + lbVal + " time=" + timeMin + " min");

    opl.end();
    oplData.end();
    cp.end();
  }

  modelDef.end();
  modelSource.end();
}