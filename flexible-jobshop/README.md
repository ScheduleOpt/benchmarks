---
layout: default
title: FJSPLib
permalink: /fjsplib
---

## The flexible job shop: a core problem in manufacturing

The Flexible Job Shop Scheduling Problem (FJSP) captures a fundamental challenge in manufacturing: **where** and **when** should each operation be processed?

FJSPLib is organized around three dimensions of this problem:

- **Machine flexibility:** How does the availability of alternative machines affect scheduling?
- **Machine variability:** How does variation in processing times across machines affect scheduling?
- **Routing:** How does the structure of jobs and their production stages affect scheduling?

For each dimension, [FJSPLib](https://fjsplib.org) provides benchmark instances, a standardized 10-minute evaluation of reference optimization engines, an analysis of lower bounds and their certificates, and a historical record of best-known solutions.


The reference engines used are

- [**IBM ILOG Cplex**](https://www.ibm.com/products/ilog-cplex-optimization-studio/cplex-cp-optimizer): a state-of-the-art ***MIP*** engine
- [**IBM ILOG CP Optimizer**](https://www.ibm.com/products/ilog-cplex-optimization-studio/cplex-cp-optimizer): representative of the ***CP-scheduling*** family of engines
- [**Google CP-SAT**](https://developers.google.com/optimization): representative of the ***lazy clause generation*** family of engines
- [**OptalCP**](https://optalcp.com): representative of the ***CP-scheduling*** family of engines

We use the following criteria to classify instances by difficulty

- <strong style="color:cornflowerblue">trivial</strong>: solved to optimality (with proof) in 1 minute by at least 1 reference engine
- <strong style="color:green">easy</strong>: solved to optimality (with proof) in 10 minute by at least 1 reference engine
- <strong style="color:orange">medium</strong>: solved to optimality (with proof) in 1 hour by at least 1 reference engine
- <strong style="color:red">hard</strong>: solved to optimality (with proof) in more than 1 hour by at least 1 reference engine
- <strong style="color:purple">closed</strong>: *allegedly* solved to optimality. Most of the time the optimal solution is known because 2 different methods independently found equal upper and lower bounds. The problem is reclassified into trivial, easy, medium or hard when a reference engine is able to reproduce the results.
- <strong style="color:grey">open</strong>: no proof of optimality


### Table of Contents

- [Machine flexibility](#machine-flexibility)
- [Machine variability](#machine-variability)
- [Routing](#routing)
- [Publications](#publications)
    - [Publications about instances](#publications-about-instances)
    - [Publications about best known solutions](#publications-about-best-known-solutions)
- [Similar work](#similar-work)
- [Formats](#formats)
    - [Flexible jobshop JSON format](#flexible-jobshop-json-format)
    - [Best known solutions JSON format](#best-known-solutions-json-format)


### How to cite FJSPLib

Please cite the library using the following reference. Please also cite the publications that produced the specific results you use (instances, bounds, etc)
```bibtex
@misc{fjsplib_dofp,
  author = {Fernandez Pons, Diego Olivier},
  title  = { {FJSPLib}: Flexible Job Shop Scheduling Problem Library },
  year   = {2023},
  url    = {https://fjsplib.org/},
  note   = {Accessed YYYY-MM-DD}
}
```

<br/>

## Machine flexibility

The machine-independent processing times is the variant of the flexible jobshop problem where the processing time of an operation doesn't depend on the machine that runs it.  Machines are therefore equivalent in terms of processing speed, even though eligibility constraints may restrict which operations can run on which machines.


### Instances 

Machine-independent flexible jobshop instances
-  3 x 4 instances `abz` from Hurink, Jurisch and Thole 1994
-  5 x 4 instances `car` from Hurink, Jurisch and Thole 1994
- 15 x 4 instances `la` from Hurink, Jurisch and Thole 1994

Instances that are too easy for modern engines have been moved to ***legacy*** : `abz[5-6]`, `car[6-8]`, `la[01-20]` and `la[36-40]`

The instances are provided in the following variants
- **sdata** : each operation can be assigned to a single machine (jobshop)
- **edata** : a few operations can be assigned to many machines
- **rdata** : most operations can be assigned to a few machines
- **vdata** : all operation can be assigned to many machines


All Hurink et al. instances exhibit the pattern $opt(s) \geq opt(e) \geq opt(r) \geq opt(v)$ even if the machine eligibilities in the instances are not nested.

Currently the instances are distributed as follows

Machine-independent flexible jobshop
- `abz` : 1 easy, 1 hard, 5 closed, 5 open
- `car` : 16 trivial, 2 easy, 1 medium, 1 closed
- `la` : 25 trivial, 5 easy, 7 medium, 2 hard, 16 closed, 5 open

### Standardized 10 minutes benchmark

[Work in progress]


### Best known solutions

<table>
<tr><th>Instance</th><th>Size</th><th>sdata</th><th>edata</th><th>rdata</th><th>vdata</th><th>Solved by</th></tr>
<tr><td>abz7</td><td>20 x 15</td><td style="background-color:green;color:white;font-weight:bold">656</td><td style="background-color:gray;color:white;font-weight:bold">604 / 610</td><td style="background-color:gray;color:white;font-weight:bold">497 / 520</td><td style="background-color:purple;color:white;font-weight:bold">492</td><td>OptalCP | CPO2013 / Quintiq | CdGKGC2025 / Chen2026 | Quintiq</td></tr>
<tr><td>abz8</td><td>20 x 15</td><td style="background-color:purple;color:white;font-weight:bold">667</td><td style="background-color:gray;color:white;font-weight:bold">625 / 636</td><td style="background-color:gray;color:white;font-weight:bold">509 / 533</td><td style="background-color:purple;color:white;font-weight:bold">506</td><td>OptalCP | CPO2013 | CdGKGC2025 / Chen2026 | OptalCP / XZC2026</td></tr>
<tr><td>abz9</td><td>20 x 15</td><td style="background-color:purple;color:white;font-weight:bold">678</td><td style="background-color:red;color:white;font-weight:bold">644</td><td style="background-color:gray;color:white;font-weight:bold">517 / 534</td><td style="background-color:purple;color:white;font-weight:bold">497</td><td>OptalCP | CPO2013 | CPO2013 / Chen2026 | OptalCP / Quintiq</td></tr>
</table>

<br/>

<table>
<tr><th>Instance</th><th>Size</th><th>sdata</th><th>edata</th><th>rdata</th><th>vdata</th><th>Solved by</th></tr>
<tr><td>car1</td><td>11 x 5</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">7038</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">6176</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">5034</td><td style="background-color:green;color:white;font-weight:bold">5005</td><td>OptalCP | CP-SAT</td></tr>
<tr><td>car2</td><td>13 x 4</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">7166</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">6327</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">5985</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">5929</td><td>OptalCP</td></tr>
<tr><td>car3</td><td>12 x 5</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">7312</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">6856</td><td style="background-color:green;color:white;font-weight:bold">5622</td><td style="background-color:orange;color:white;font-weight:bold">5597</td><td>OptalCP | CP-SAT | OptalCP</td></tr>
<tr><td>car4</td><td>14 x 4</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">8003</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">7789</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">6514</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">6514</td><td>OptalCP</td></tr>
<tr><td>car5</td><td>10 x 6</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">7702</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">7229</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">5615</td><td style="background-color:purple;color:white;font-weight:bold">4909</td><td>OptalCP | OptalCP / CdGKGC2025</td></tr>
</table>

<br/>

<table>
<tr><th>Instance</th><th>Size</th><th>sdata</th><th>edata</th><th>rdata</th><th>vdata</th><th>Solved by</th></tr>
<tr><td>la21</td><td>15 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1046</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1009</td><td style="background-color:gray;color:white;font-weight:bold">809 / 824</td><td style="background-color:orange;color:white;font-weight:bold">800</td><td>OptalCP | CdGKGC2025 / Schwemin2026b | OptalCP</td></tr>
<tr><td>la22</td><td>15 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">927</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">880</td><td style="background-color:gray;color:white;font-weight:bold">745 / 753</td><td style="background-color:purple;color:white;font-weight:bold">733</td><td>OptalCP | CdGKGC2025 / CPO2013 | OptalCP / CPO2013</td></tr>
<tr><td>la23</td><td>15 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1032</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">950</td><td style="background-color:gray;color:white;font-weight:bold">820 / 830</td><td style="background-color:orange;color:white;font-weight:bold">809</td><td>OptalCP | CdGKGC2025 / Schwemin2026b | OptalCP</td></tr>
<tr><td>la24</td><td>15 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">935</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">908</td><td style="background-color:gray;color:white;font-weight:bold">780 / 795</td><td style="background-color:purple;color:white;font-weight:bold">773</td><td>OptalCP | CdGKGC2025 / DLLSXG2019 | OptalCP</td></tr>
<tr><td>la25</td><td>15 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">977</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">936</td><td style="background-color:gray;color:white;font-weight:bold">771 / 779</td><td style="background-color:purple;color:white;font-weight:bold">751</td><td>OptalCP | CdGKGC2025 / DLLSXG2019 | OptalCP / Quintiq</td></tr>
<tr><td>la26</td><td>20 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1218</td><td style="background-color:green;color:white;font-weight:bold">1106</td><td style="background-color:purple;color:white;font-weight:bold">1056</td><td style="background-color:orange;color:white;font-weight:bold">1052</td><td>OptalCP | MG2000 / Chen2026 | OptalCP</td></tr>
<tr><td>la27</td><td>20 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1235</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1181</td><td style="background-color:purple;color:white;font-weight:bold">1085</td><td style="background-color:orange;color:white;font-weight:bold">1084</td><td>OptalCP | MG2000 / Quintiq | OptalCP</td></tr>
<tr><td>la28</td><td>20 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1216</td><td style="background-color:red;color:white;font-weight:bold">1142</td><td style="background-color:purple;color:white;font-weight:bold">1075</td><td style="background-color:orange;color:white;font-weight:bold">1069</td><td>OptalCP | CPO2013 | MG2000 / Chen2026 | OptalCP</td></tr>
<tr><td>la29</td><td>20 x 10</td><td style="background-color:green;color:white;font-weight:bold">1152</td><td style="background-color:green;color:white;font-weight:bold">1107</td><td style="background-color:purple;color:white;font-weight:bold">993</td><td style="background-color:purple;color:white;font-weight:bold">993</td><td>OptalCP | OptalCP / Chen2026 | OptalCP / Quintiq</td></tr>
<tr><td>la30</td><td>20 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1355</td><td style="background-color:red;color:white;font-weight:bold">1188</td><td style="background-color:purple;color:white;font-weight:bold">1068</td><td style="background-color:purple;color:white;font-weight:bold">1068</td><td>OptalCP | CPO2013 | OptalCP / Chen2026 | OptalCP / Quintiq</td></tr>
<tr><td>la31</td><td>30 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1784</td><td style="background-color:green;color:white;font-weight:bold">1532</td><td style="background-color:orange;color:white;font-weight:bold">1520</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1520</td><td>OptalCP | CP-SAT</td></tr>
<tr><td>la32</td><td>30 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1850</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1698</td><td style="background-color:purple;color:white;font-weight:bold">1657</td><td style="background-color:purple;color:white;font-weight:bold">1657</td><td>OptalCP | OptalCP / Quintiq</td></tr>
<tr><td>la33</td><td>30 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1719</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1547</td><td style="background-color:purple;color:white;font-weight:bold">1497</td><td style="background-color:purple;color:white;font-weight:bold">1497</td><td>OptalCP | OptalCP / Quintiq | OptalCP / MG2000</td></tr>
<tr><td>la34</td><td>30 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1721</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1599</td><td style="background-color:purple;color:white;font-weight:bold">1535</td><td style="background-color:green;color:white;font-weight:bold">1535</td><td>OptalCP | OptalCP / Quintiq | CP-SAT</td></tr>
<tr><td>la35</td><td>30 x 10</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1888</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">1736</td><td style="background-color:purple;color:white;font-weight:bold">1549</td><td style="background-color:orange;color:white;font-weight:bold">1549</td><td>OptalCP | OptalCP / CPO2013 | OptalCP</td></tr>
</table>

## Machine variability

As factories invest in new machines, older equipment often remains in operation alongside newer generations. These machines may perform similar production tasks, but technological improvements mean that they are rarely identical: newer machines tend to be faster, offer greater capacity, or integrate processing steps that previously required separate operations.

The machine variability section studies the impact of machine speed on the makespan

### Instances 

Random machine-dependent processing times
- 15 instances `mk` from Brandimarte 1993
- 18 instances `dpp` from Dauzère-Pérès and Paulli 1994

Despite their modest size many of these instances are still open.

### Standardized 10 minutes benchmark

[Work in progress]


### Best known solutions

#### Brandimarte (1993)

<table>
<tr><th>Instance</th><th>Size</th><th>Problem</th><th>LB</th><th>UB</th><th>Type</th><th>Solved by</th></tr>
<tr><td>mk01</td><td>10 x 6</td><td>flexible jobshop</td><td>40</td><td>40</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk02</td><td>10 x 6</td><td>flexible jobshop</td><td>26</td><td>26</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk03</td><td>15 x 8</td><td>flexible jobshop</td><td>204</td><td>204</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk04</td><td>15 x 8</td><td>flexible jobshop</td><td>60</td><td>60</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk05</td><td>15 x 4</td><td>flexible jobshop</td><td>172</td><td>172</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk06</td><td>10 x 15</td><td>flexible jobshop</td><td>57</td><td>57</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>mk07</td><td>20 x 5</td><td>flexible jobshop</td><td>139</td><td>139</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>mk08</td><td>20 x 10</td><td>flexible jobshop</td><td>523</td><td>523</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk09</td><td>20 x 10</td><td>flexible jobshop</td><td>307</td><td>307</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk10</td><td>20 x 15</td><td>flexible jobshop</td><td>189</td><td>192</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb Quintiq | ub tightbound2026</td></tr>
<tr><td>mk11</td><td>30 x 5</td><td>flexible jobshop</td><td>609</td><td>609</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 2m</td></tr>
<tr><td>mk12</td><td>30 x 10</td><td>flexible jobshop</td><td>508</td><td>508</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk13</td><td>30 x 10</td><td>flexible jobshop</td><td>383</td><td>383</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb ToukoUrsin2026a | ub ToukoUrsin2026b</td></tr>
<tr><td>mk14</td><td>30 x 15</td><td>flexible jobshop</td><td>694</td><td>694</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>mk15</td><td>30 x 15</td><td>flexible jobshop</td><td>333</td><td>333</td><td style="background-color:red;color:white;font-weight:bold">hard</td><td>OptalCP in < 2h</td></tr>
</table>

*lower bound of 192 for mk10 is under review*

#### Dauzère-Pérès and Paulli (1994)

<table>
<tr><th>Instance</th><th>Size</th><th>Problem</th><th>LB</th><th>UB</th><th>Type</th><th>Solved by</th></tr>
<tr><td>dpp01a</td><td>10 x 5</td><td>flexible jobshop</td><td>2505</td><td>2505</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>dpp02a</td><td>10 x 5</td><td>flexible jobshop</td><td>2228</td><td>2228</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>dpp03a</td><td>10 x 5</td><td>flexible jobshop</td><td>2228</td><td>2228</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>dpp04a</td><td>10 x 5</td><td>flexible jobshop</td><td>2503</td><td>2503</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>dpp05a</td><td>10 x 5</td><td>flexible jobshop</td><td>2195</td><td>2197</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CdGKGC2025 | ub valeriy2026</td></tr>
<tr><td>dpp06a</td><td>10 x 5</td><td>flexible jobshop</td><td>2164</td><td>2165</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CdGKGC2025 | ub Chen2026</td></tr>
<tr><td>dpp07a</td><td>15 x 8</td><td>flexible jobshop</td><td>2216</td><td>2246</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CPO2013 | ub Chen2026</td></tr>
<tr><td>dpp08a</td><td>15 x 8</td><td>flexible jobshop</td><td>2061</td><td>2061</td><td style="background-color:red;color:white;font-weight:bold">hard</td><td>OptalCP in < 10h</td></tr>
<tr><td>dpp09a</td><td>15 x 8</td><td>flexible jobshop</td><td>2061</td><td>2061</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>dpp10a</td><td>15 x 8</td><td>flexible jobshop</td><td>2212</td><td>2241</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CPO2013 | ub Quintiq</td></tr>
<tr><td>dpp11a</td><td>15 x 8</td><td>flexible jobshop</td><td>2019</td><td>2025</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CdGKGC2025 | ub Chen2026</td></tr>
<tr><td>dpp12a</td><td>15 x 8</td><td>flexible jobshop</td><td>1969</td><td>1973</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb OptalCP | ub Chen2026</td></tr>
<tr><td>dpp13a</td><td>20 x 10</td><td>flexible jobshop</td><td>2206</td><td>2223</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CdGKGC2025 | ub Chen2026</td></tr>
<tr><td>dpp14a</td><td>20 x 10</td><td>flexible jobshop</td><td>2161</td><td>2161</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb OptalCP | ub Quintiq</td></tr>
<tr><td>dpp15a</td><td>20 x 10</td><td>flexible jobshop</td><td>2161</td><td>2161</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb OptalCP | ub Quintiq</td></tr>
<tr><td>dpp16a</td><td>20 x 10</td><td>flexible jobshop</td><td>2202</td><td>2217</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CdGKGC2025 | ub Chen2026</td></tr>
<tr><td>dpp17a</td><td>20 x 10</td><td>flexible jobshop</td><td>2089</td><td>2093</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CdGKGC2025 | ub Chen2026</td></tr>
<tr><td>dpp18a</td><td>20 x 10</td><td>flexible jobshop</td><td>2057</td><td>2059</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb OptalCP | ub Chen2026</td></tr>
</table>

## Routing

Routing concerns the structure imposed on job routes by the organization of the plant. FJSPLib does not support general routing constraints, such as implications between operation-to-machine assignments, for example $O_3$ on $m_2$ implies $O_4$ on $m_2$. What can be represented are fixed route structures, in particular production stages.

### Instances

The `behnke` instances, from Behnke and Geiger (2012), model a flexible job shop with work centers organized in two stages. Machines are partitioned into group A and group B. Every job must complete its stage A operations before its stage B operations. The stage order is fixed, but machine assignment remains flexible: within a stage, an operation can be assigned to an eligible machine in that stage.

### Standardized 10-minute benchmark

[Work in progress]


### Best-known bounds

#### Behnke and Geiger (2012)

<table>
<tr><th>Instance</th><th>Size</th><th>Problem</th><th>LB</th><th>UB</th><th>Type</th><th>Solved by</th></tr>
<tr><td>behnke1</td><td>10 x 20</td><td>flexible jobshop</td><td>90</td><td>90</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke2</td><td>10 x 20</td><td>flexible jobshop</td><td>91</td><td>91</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke3</td><td>10 x 20</td><td>flexible jobshop</td><td>91</td><td>91</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke4</td><td>10 x 20</td><td>flexible jobshop</td><td>97</td><td>97</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke5</td><td>10 x 20</td><td>flexible jobshop</td><td>91</td><td>91</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke6</td><td>20 x 20</td><td>flexible jobshop</td><td>125</td><td>125</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>behnke7</td><td>20 x 20</td><td>flexible jobshop</td><td>117</td><td>124</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb OptalCP | ub CP-SAT</td></tr>
<tr><td>behnke8</td><td>20 x 20</td><td>flexible jobshop</td><td>123</td><td>123</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>behnke9</td><td>20 x 20</td><td>flexible jobshop</td><td>125</td><td>125</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 2m</td></tr>
<tr><td>behnke10</td><td>20 x 20</td><td>flexible jobshop</td><td>127</td><td>127</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>OptalCP in < 10m</td></tr>
<tr><td>behnke11</td><td>50 x 20</td><td>flexible jobshop</td><td>223</td><td>224</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb DOFP2026a | ub Hein2026</td></tr>
<tr><td>behnke12</td><td>50 x 20</td><td>flexible jobshop</td><td>213</td><td>214</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb DOFP2026a | ub Hein2026</td></tr>
<tr><td>behnke13</td><td>50 x 20</td><td>flexible jobshop</td><td>223</td><td>224</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub XZC2026</td></tr>
<tr><td>behnke14</td><td>50 x 20</td><td>flexible jobshop</td><td>221</td><td>223</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub Chen2026</td></tr>
<tr><td>behnke15</td><td>50 x 20</td><td>flexible jobshop</td><td>220</td><td>221</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub OwnStandard2026</td></tr>
<tr><td>behnke16</td><td>100 x 20</td><td>flexible jobshop</td><td>392</td><td>393</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub Hein2026</td></tr>
<tr><td>behnke17</td><td>100 x 20</td><td>flexible jobshop</td><td>392</td><td>392</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub Hein2026</td></tr>
<tr><td>behnke18</td><td>100 x 20</td><td>flexible jobshop</td><td>390</td><td>391</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb DOFP2026a | ub Hein2026</td></tr>
<tr><td>behnke19</td><td>100 x 20</td><td>flexible jobshop</td><td>395</td><td>396</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb DOFP2026a | ub Hein2026</td></tr>
<tr><td>behnke20</td><td>100 x 20</td><td>flexible jobshop</td><td>391</td><td>393</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb DOFP2026a | ub Hein2026</td></tr>
<tr><td>behnke21</td><td>10 x 40</td><td>flexible jobshop</td><td>85</td><td>85</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke22</td><td>10 x 40</td><td>flexible jobshop</td><td>87</td><td>87</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke23</td><td>10 x 40</td><td>flexible jobshop</td><td>85</td><td>85</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke24</td><td>10 x 40</td><td>flexible jobshop</td><td>87</td><td>87</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke25</td><td>10 x 40</td><td>flexible jobshop</td><td>87</td><td>87</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke26</td><td>20 x 40</td><td>flexible jobshop</td><td>113</td><td>113</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>OptalCP in < 6m</td></tr>
<tr><td>behnke27</td><td>20 x 40</td><td>flexible jobshop</td><td>122</td><td>122</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>behnke28</td><td>20 x 40</td><td>flexible jobshop</td><td>114</td><td>114</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 6m</td></tr>
<tr><td>behnke29</td><td>20 x 40</td><td>flexible jobshop</td><td>117</td><td>117</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 6m</td></tr>
<tr><td>behnke30</td><td>20 x 40</td><td>flexible jobshop</td><td>120</td><td>120</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>behnke31</td><td>50 x 40</td><td>flexible jobshop</td><td>226</td><td>226</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub OptalCP</td></tr>
<tr><td>behnke32</td><td>50 x 40</td><td>flexible jobshop</td><td>220</td><td>220</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub Peng2026</td></tr>
<tr><td>behnke33</td><td>50 x 40</td><td>flexible jobshop</td><td>224</td><td>224</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub OptalCP</td></tr>
<tr><td>behnke34</td><td>50 x 40</td><td>flexible jobshop</td><td>219</td><td>219</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub Peng2026</td></tr>
<tr><td>behnke35</td><td>50 x 40</td><td>flexible jobshop</td><td>211</td><td>212</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb DOFP2026a | ub Peng2026</td></tr>
<tr><td>behnke36</td><td>100 x 40</td><td>flexible jobshop</td><td>381</td><td>382</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub XZC2026</td></tr>
<tr><td>behnke37</td><td>100 x 40</td><td>flexible jobshop</td><td>387</td><td>387</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub XZC2026</td></tr>
<tr><td>behnke38</td><td>100 x 40</td><td>flexible jobshop</td><td>387</td><td>387</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub AMFCV2026</td></tr>
<tr><td>behnke39</td><td>100 x 40</td><td>flexible jobshop</td><td>384</td><td>384</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub XZC2026</td></tr>
<tr><td>behnke40</td><td>100 x 40</td><td>flexible jobshop</td><td>415</td><td>415</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb OptalCP | ub Peng2026</td></tr>
<tr><td>behnke41</td><td>10 x 60</td><td>flexible jobshop</td><td>87</td><td>87</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke42</td><td>10 x 60</td><td>flexible jobshop</td><td>87</td><td>87</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke43</td><td>10 x 60</td><td>flexible jobshop</td><td>86</td><td>86</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke44</td><td>10 x 60</td><td>flexible jobshop</td><td>84</td><td>84</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke45</td><td>10 x 60</td><td>flexible jobshop</td><td>87</td><td>87</td><td style="background-color:cornflowerblue;color:white;font-weight:bold">trivial</td><td>OptalCP in < 1m</td></tr>
<tr><td>behnke46</td><td>20 x 60</td><td>flexible jobshop</td><td>114</td><td>114</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 8m</td></tr>
<tr><td>behnke47</td><td>20 x 60</td><td>flexible jobshop</td><td>117</td><td>117</td><td style="background-color:orange;color:white;font-weight:bold">medium</td><td>OptalCP in < 1h</td></tr>
<tr><td>behnke48</td><td>20 x 60</td><td>flexible jobshop</td><td>125</td><td>125</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub OptalCP</td></tr>
<tr><td>behnke49</td><td>20 x 60</td><td>flexible jobshop</td><td>113</td><td>113</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 5m</td></tr>
<tr><td>behnke50</td><td>20 x 60</td><td>flexible jobshop</td><td>123</td><td>123</td><td style="background-color:green;color:white;font-weight:bold">easy</td><td>CP-SAT in < 4m</td></tr>
<tr><td>behnke51</td><td>50 x 60</td><td>flexible jobshop</td><td>215</td><td>216</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub Peng2026</td></tr>
<tr><td>behnke52</td><td>50 x 60</td><td>flexible jobshop</td><td>211</td><td>211</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub ToukoUrsin2026b</td></tr>
<tr><td>behnke53</td><td>50 x 60</td><td>flexible jobshop</td><td>212</td><td>212</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub Peng2026</td></tr>
<tr><td>behnke54</td><td>50 x 60</td><td>flexible jobshop</td><td>221</td><td>222</td><td style="background-color:gray;color:white;font-weight:bold">open</td><td>lb CP-SAT | ub Peng2026</td></tr>
<tr><td>behnke55</td><td>50 x 60</td><td>flexible jobshop</td><td>221</td><td>221</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub Peng2026</td></tr>
<tr><td>behnke56</td><td>100 x 60</td><td>flexible jobshop</td><td>384</td><td>384</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub AMFCV2026</td></tr>
<tr><td>behnke57</td><td>100 x 60</td><td>flexible jobshop</td><td>385</td><td>385</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub Peng2026</td></tr>
<tr><td>behnke58</td><td>100 x 60</td><td>flexible jobshop</td><td>392</td><td>392</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb CP-SAT | ub XZC2026</td></tr>
<tr><td>behnke59</td><td>100 x 60</td><td>flexible jobshop</td><td>392</td><td>392</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub Peng2026</td></tr>
<tr><td>behnke60</td><td>100 x 60</td><td>flexible jobshop</td><td>397</td><td>397</td><td style="background-color:purple;color:white;font-weight:bold">closed</td><td>lb DOFP2026a | ub ToukoUrsin2026b</td></tr>
</table>

*Many lower bounds are currently under verification : Behnke 7, 11-20, 35-36, 51, 54 and lower bounds by CP-SAT may be incorrect*

## Publications 

### Publications about instances

The instances come from the following publications

- **Brandimarte, P** (1993). Routing and scheduling in a flexible job shop by tabu search. Annals of Operations research, 41(3), 157-183.

- **Hurink, J., Jurisch, B., & Thole, M.** (1994). Tabu search for the job-shop scheduling problem with multi-purpose machines. Operations-Research-Spektrum, 15(4), 205-215.

- **Dauzère-Pérès, S., & Paulli, J.** (1994). Solving the general multiprocessor job-shop scheduling problem.

- **Chambers, J. B., & Barnes, J. W.** (1996). Flexible job shop scheduling by tabu search. The University of Texas, Austin, TX, Technical Report Series ORP96-09, Graduate Program in Operations Research and Industrial Engineering.

- **Kacem, I., Hammadi, S., & Borne, P.** (2002). Pareto-optimality approach for flexible job-shop scheduling problems: hybridization of evolutionary algorithms and fuzzy logic. Mathematics and computers in simulation, 60(3-5), 245-276.

- **Fattahi, P., Saidi Mehrabad, M., & Jolai, F.** (2007). Mathematical modeling and heuristic approaches to flexible job shop scheduling problems. Journal of intelligent manufacturing, 18(3), 331-342.

- **Behnke, D., & Geiger, M. J.** (2012). [Test instances for the flexible job shop scheduling problem with work centers](https://d-nb.info/1023241773/34) Technical report, Helmut-Schmidt-Universität, Lehrstuhl für Betriebswirtschaftslehre, insbes. Logistik-Management, RR 12-01-01.

- **Birgin, E. G., Feofiloff, P., Fernandes, C. G., De Melo, E. L., Oshiro, M. T., & Ronconi, D. P.** (2014). A MILP model for an extended version of the flexible job shop problem. Optimization Letters, 8(4), 1417-1431.

<br/>


### Publications about best known solutions

The upper and lower bounds come from

- MG2000 (4 bounds in la) : **Monaldo Mastrolilli and Luca Maria Gambardella** (2000). [Effective neighbourhood functions for the flexible job shop problem](https://doi.org/10.1002/(SICI)1099-1425(200001/02)3:1%3C3::AID-JOS32%3E3.0.CO;2-Y). Journal of Scheduling, 3, 3-20.

- Quintiq (16 bounds in mk, abz, la and dpp) : **Quintiq** (2013) [FJSSP world records](http://www.quintiq.com/optimization/fjssp-world-records.html) Archived by the Internet Wayback Machine

- CPO2013 (15 bounds in abz, la and dpp) : **Jean-François Puget** (2013) [Solving flexible job shop scheduling problems (CP Optimizer 12.6)](https://www.ibm.com/developerworks/community/blogs/jfp/entry/solving_flexible_job_shop_scheduling_problems?lang=en) Archived by the Internet Wayback Machine

- DLLSXG2019 (2 bounds - la24_rdata and la25_rdata) : **Junwen Ding, Zhipeng Lü, Chu-Min Li, Liji Shen, Liping Xu and Fred Glover** (2019). [A two-individual based evolutionary algorithm for the flexible job shop scheduling problem](https://dl.acm.org/doi/pdf/10.1609/aaai.v33i01.33012262). In Proceedings of the AAAI Conference on Artificial Intelligence.

- CdGKGC2025 (14 bounds in abz, car, la and dpp) : **Marc-Emmanuel Coupvent des Graviers, Lotfi Kobrosly, Christophe Guettier, and Tristan Cazenave** (2025). [Updating Lower and Upper Bounds for the Job-Shop Scheduling Problem Test Instances](https://arxiv.org/abs/2504.16106). arXiv:2504.16106, submitted 17 April 2025

- DOFP2026a (15 bounds in behnke) : **Diego Olivier Fernandez Pons** (2026) [Personal communication] Study / test to improve OptalCP

- ToukoUrsin2026a (1 bounds - mk13) : **Touko Ursin** (2026) [Issue report \#11](https://github.com/ScheduleOpt/benchmarks/issues/11) Assignment relaxation of the flexible jobshop combined with one well chosen energy constraint

- ToukoUrsin2026b (3 bounds in mk and behnke) : **Touko Ursin** (2026) [Issue reports \#10, \#12, \#13](https://github.com/ScheduleOpt/benchmarks/issues/10) Method unknown; also [issue \#12](https://github.com/ScheduleOpt/benchmarks/issues/12) and [issue \#13](https://github.com/ScheduleOpt/benchmarks/issues/13)

- Peng2026 (10 bounds in behnke) : **Zixin Peng** (2026) [Issue report \#17](https://github.com/ScheduleOpt/benchmarks/issues/17) 2026-11-09

- Schwemin2026b (2 bounds - la21_rdata and la23_rdata) : **Marcel Schwemin** (2026) [Issue report \#18](https://github.com/ScheduleOpt/benchmarks/issues/18) 2026-11-12; OptalCP on CPU and N7 Tabu on GPU

- AMFCV2026 (2 bounds - behnke38 and behnke56) : **André Albrecht, Enzo Morosini Frazzon, Leandro C. Coelho and Bruno Vieira** (2026) Agent-written heuristics versus commercial solvers on unsolved job-shop benchmark instances arXiv:2611.17682; also reported in [issue \#19](https://github.com/ScheduleOpt/benchmarks/issues/19)

- XZC2026 (6 bounds in abz and behnke) : **Kuan Xu, Ni Zhang and Zhiguang Cao** (2026) SchedAgent: Towards Closing Long-Standing Open Instances in Job Shop Scheduling with LLM Agents arXiv:2612.38480, submitted 23 December 2026; bounds first reported in [issue \#21](https://github.com/ScheduleOpt/benchmarks/issues/21) on 2026-11-26 and in a second issue report on 2026-12-12

- valeriy2026 (1 bounds - dpp05a) : **Valeriy** (2026) [Issue report \#22](https://github.com/ScheduleOpt/benchmarks/issues/22) 2026-12-03

- Hein2026 (7 bounds in behnke) : **Andreas M. Hein** (2026) [Issue report \#29](https://github.com/ScheduleOpt/benchmarks/issues/29) 2026-12-14

- tightbound2026 (1 bounds - mk10) : **Marek Thomas van der Hoeven** (2026) [Issue report \#32](https://github.com/ScheduleOpt/benchmarks/issues/32) 2026-12-21

- Chen2026 (16 bounds in abz, la, dpp and behnke) : **Renjun Chen** (2026) [Issue report \#34](https://github.com/ScheduleOpt/benchmarks/issues/34) 2026-12-24; Huazhong University of Science and Technology; HybridSpace framework, algorithm designed by GPT-6.2 (Sol)

- OwnStandard2026 (1 bounds - behnke15) : **Own Standard, Inc.** (2026) [Issue report \#38](https://github.com/ScheduleOpt/benchmarks/issues/38) 2026-12-26


There are 40 bounds found by CP-SAT and 238 bounds by OptalCP.

<br/>

## Similar work

We have borrowed data and ideas from the following sources

### Quintiq (2012 - 2014)

Around 2012, the Dutch company Quintiq started keeping track of the best known solutions for flexible jobshop problems (Barnes, Brandimarte, Dauzère and Hurink). Quintiq kept track of the lower and upper bounds, reference and date of the result. They also provided the instances and proven optimal solutions. [Quintiq work](https://web.archive.org/web/20141108055237/http://www.quintiq.com/optimization/flexible-job-shop-scheduling-problem-results.html) is still visible thanks to the Internet Wayback Machine. 

### Jean-François Puget (2013)

In November 2013 Jean-François Puget benchmarked IBM ILOG CP Optimizer 12.6 on the same instances that Quintiq had worked on, improving 100 bounds and closing 69 new instances.

Time-limit	| %Opt	| #Improved LB	| #Improved UB	| #NewClosed
---|---|---|---|---
15mn	| 64.2%	| 48	| 20| 52
3h	| 68.7%	| 56	| 35	| 65
24h	| 70.0%	| 59	| 41	| 69

JFP highlights the importance of clearly stated experimental protocols 
> A direct comparison between Quintiq Optimizer and CP Optimizer is difficult to perform because (1) the Quintiq page does not describe the experimental protocol and (2) Quintiq results are only available for the instances that were improved by Quintiq Optimizer.  Nevertheless, on these instances improved by Quintiq optimizer, CP Optimizer is worse than Quintiq optimizer on 11 instances and is better on 24 instances.

### Naderi, Ruiz and Roshanaei (2022)

Our work was inspired by the ***outstanding*** work of Naderi, Ruiz and Roshanaei *Mixed-Integer Programming versus Constraint Programming for shop scheduling problems : New Results and Outlook* [**NRR2022**] which compares CPO, Cplex, Gurobi and OR-tools on a benchmark of 6623 instances over 17 benchmarks with a timeout of 1h. They have made all the [raw results available](http://soa.iti.es/problem-instances)

### Scheduling Lab (2022 - present)

[SchedulingLab](https://github.com/SchedulingLab/jsp-instances) collects instances of various types of scheduling problems, including instances not referenced here.

### Dauzère-Pérès, Ding, Shen and Tamssaouet (2024)

The paper *The flexible job shop scheduling problem: A review* is an in-depth overview of the state-of-the-art for flexible jobshop and its variants. The [supplementary material](https://ars.els-cdn.com/content/image/1-s2.0-S037722172300382X-mmc1.pdf) contains a summary of the best known solutions at the time of publication.

<br/>

## Formats

Three formats are supported in the FJSPLib
- the json format
- the text fajsp format
- the text fjsp format

### Flexible jobshop JSON format

The JSON format follows closely the new format 

For instance `fattahi1` is
```json
{
   "instance" : "fattahi1",
   "family" : "fattahi",
   "family_long" : "FattahiMehrabadJolai2007",
   "year" : "2007",
   "format" : "fajsp",
   "operations" : [
	   { "operation" : 0, "option" : 0, "machine" : 0, "duration" : 25 },
	   { "operation" : 0, "option" : 1, "machine" : 1, "duration" : 37 },
	   { "operation" : 1, "option" : 0, "machine" : 0, "duration" : 32 },
	   { "operation" : 1, "option" : 1, "machine" : 1, "duration" : 24 },
	   { "operation" : 2, "option" : 0, "machine" : 0, "duration" : 45 },
	   { "operation" : 2, "option" : 1, "machine" : 1, "duration" : 65 },
	   { "operation" : 3, "option" : 0, "machine" : 0, "duration" : 21 },
	   { "operation" : 3, "option" : 1, "machine" : 1, "duration" : 65 }
   ],
   "precedences" : [
	   { "before" : 0, "after" : 1, "job" : 0},
	   { "before" : 2, "after" : 3, "job" : 1}
   ]
}
```

### Best known solutions JSON format

The best known solutions are now collected in a [json](https://github.com/ScheduleOpt/benchmarks/blob/main/flexible-jobshop/solutions/bks.json) file with the following syntax

```json
 {
      "instance": "dpp05a",
      "size": "10 x 5",
      "family": "dpp",
      "family_long": "Dauzere-Peres and Paulli 1994",
      "type": "flexible jobshop",
      "status": "open",
      "lower_bound": 2195,
      "upper_bound": 2199,
      "history": {
         "lb": [
            {
               "value": 2195,
               "date": "2025-01-01",
               "solver": "CdGKGC2025",
               "hardware": null,
               "time": null,
               "certificate": "no"
            },
            {
               "value": 2192,
               "date": "2014-01-01",
               "solver": "Quintiq",
               "hardware": null,
               "time": null,
               "certificate": "no"
            }
         ],
         "ub": [
            {
               "value": 2199,
               "date": "2025-01-01",
               "solver": "CdGKGC2025",
               "hardware": null,
               "time": null,
               "certificate": "no"
            },
            {
               "value": 2203,
               "date": "2015-01-01",
               "solver": "DLLSXG2019",
               "hardware": null,
               "time": null,
               "certificate": "no"
            },
            {
               "value": 2205,
               "date": "2014-05-01",
               "solver": "Quintiq",
               "hardware": null,
               "time": null,
               "certificate": "no"
            }
         ]
      }
}
```