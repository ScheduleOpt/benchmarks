using CP;

int N = ...;
int M = ...;

tuple Op {
  int id;
  int machine;
  int duration;
  int prev;      // id of the previous operation of the same job, -1 if first
};

{Op} Ops = ...;
{int} lastOps = ...;

range ids = 0..N-1;
range machines = 0..M-1;

int dur[ids];
int pred[ids];
{int} opsOnMachine[machines];

execute {
  for (var o in Ops) {
    dur[o.id] = o.duration;
    pred[o.id] = o.prev;
    opsOnMachine[o.machine].add(o.id);
  }
}

dvar interval itv[i in ids] size dur[i];

minimize max(i in lastOps) endOf(itv[i]);

subject to {
  forall(i in ids : pred[i] >= 0) endBeforeStart(itv[pred[i]], itv[i]);
  forall(m in machines) noOverlap(all(i in opsOnMachine[m]) itv[i]);
}