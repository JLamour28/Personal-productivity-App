/**
 * Demo data: seeds sample tasks on a visitor's first load.
 * Runs once per browser (flag below), so deleting tasks keeps them deleted.
 */
(function () {
  try {
    var FLAG = "taskManager_demoSeeded", KEY = "taskManager_tasks";
    if (localStorage.getItem(FLAG)) return;
    var existing = localStorage.getItem(KEY);
    if (existing && existing !== "[]") { localStorage.setItem(FLAG, "1"); return; }
    function d(off) { var x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
    var n = 0, now = Date.now();
    function id() { n++; return "demo_" + n + "_" + Math.random().toString(36).slice(2, 8); }
    var T = [
      ["Deploy Service Cloud Voice story to UAT", "Promote through Copado, then run the Robotic Testing suite.", "work", "high", 0, false, [["Validate deployment", 1], ["Run CRT regression", 1], ["Send UAT sign-off request", 0]]],
      ["Fix record-triggered Flow on Case", "Get Records returns null when the Account is missing. Add a fault path.", "work", "high", -1, false, [["Reproduce in sandbox", 1], ["Add null check decision", 0], ["Write Apex test", 0]]],
      ["Agentforce Specialist exam", "Final revision on Prompt Builder template types and the Testing Center.", "work", "high", 9, false, [["Data Library notes", 1], ["Practice set 3", 0], ["Book exam slot", 1]]],
      ["Prompt library: add five new templates", "", "work", "medium", 4, false, [["Case summary", 1], ["Email reply", 0], ["Apex code review", 0]]],
      ["Weekly team sync notes", "Share Copado pipeline status and blockers.", "work", "medium", 2, false, []],
      ["Backtest the FVG retrace model", "NAS100, last 60 sessions, NY AM only. Log R multiples.", "personal", "medium", 3, false, [["Export M1 data", 1], ["Mark setups", 0], ["Summarise win rate", 0]]],
      ["Finish chapter 4 of the storybook", "Illustrations for the forest scene still to do.", "personal", "low", 12, false, [["Write text", 1], ["Sketch spreads", 0]]],
      ["School pickup schedule for next term", "", "personal", "medium", 6, false, []],
      ["Groceries", "", "shopping", "low", 1, false, [["Coffee beans", 0], ["Oats", 1], ["Fruit", 0]]],
      ["New laptop stand", "Compare two options under R800.", "shopping", "low", 15, false, []],
      ["Morning run, 5 km", "", "health", "medium", 0, false, []],
      ["Book dentist check-up", "", "health", "low", 10, false, []],
      ["Renew domain for the CV site", "", "other", "medium", 20, false, []],
      ["Copado back deployment to training org", "", "work", "high", -3, true, [["Create user story", 1], ["Deploy", 1]]],
      ["Penteract website copy update", "", "work", "medium", -5, true, []],
      ["Gym session", "", "health", "medium", -1, true, []],
      ["Pay rent", "", "other", "high", -2, true, []],
      ["Read: The Daily Stoic, week 49", "", "personal", "low", -4, true, []]
    ];
    var tasks = T.map(function (t, i) {
      var created = new Date(now - (8 + i) * 3600000 * 9).toISOString();
      return { id: id(), title: t[0], description: t[1], category: t[2], priority: t[3], dueDate: d(t[4]), completed: t[5],
        subtasks: t[6].map(function (s) { return { id: id(), title: s[0], completed: !!s[1] }; }),
        order: i, createdAt: created, updatedAt: created };
    });
    localStorage.setItem(KEY, JSON.stringify(tasks));
    localStorage.setItem(FLAG, "1");
  } catch (e) { console.warn("Demo data not loaded:", e); }
})();
