---------------------------- MODULE ForkDisabled ----------------------------
EXTENDS TLC

CONSTANT Inputs
VARIABLES oldApkWork, requested, installed, listRuns

vars == <<oldApkWork, requested, installed, listRuns>>

Init ==
  /\ oldApkWork = TRUE
  /\ requested = FALSE
  /\ installed = FALSE
  /\ listRuns = FALSE

Handle(input) ==
  /\ oldApkWork' = IF input \in {"startup", "legacyWorker", "legacyNotice"}
                  THEN FALSE ELSE oldApkWork
  /\ UNCHANGED <<requested, installed>>
  /\ listRuns' = (listRuns \/ input = "dataLists")

Next == \E input \in Inputs : Handle(input)
NoApkSideEffect == ~requested /\ ~installed
ListsIndependent == ENABLED Handle("dataLists")
=============================================================================
