import { readFile, writeFile } from "node:fs/promises";

const date = new Date().toISOString().slice(0, 10);
const snapshot = JSON.parse(await readFile("app/stats.json", "utf8"));

async function get(url, opts) {
  const r = await fetch(url, {
    ...opts,
    headers: { "User-Agent": "Mozilla/5.0", ...opts?.headers },
    signal: AbortSignal.timeout(9000),
  });
  if (!r.ok) throw Error("HTTP " + r.status);
  return r;
}

function number(value) {
  if (!/^\d+$/.test(String(value))) throw Error("Missing metric");
  return Number(value);
}

const sources = {
  async LeetCode() {
    const r = await get("https://leetcode.com/graphql/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `{
          matchedUser(username: "Ashray_shetty") {
            badges { displayName }
            submitStatsGlobal { acSubmissionNum { difficulty count } }
            userCalendar { streak totalActiveDays submissionCalendar }
            tagProblemCounts {
              advanced { tagName problemsSolved }
              intermediate { tagName problemsSolved }
              fundamental { tagName problemsSolved }
            }
          }
        }`,
      }),
    });
    const user = (await r.json()).data.matchedUser;
    const counts = ["Easy", "Medium", "Hard"].map((level) =>
      number(
        user.submitStatsGlobal.acSubmissionNum.find(
          (row) => row.difficulty === level,
        )?.count,
      ),
    );
    const total = counts.reduce((a, b) => a + b, 0);

    const rawCal = JSON.parse(user.userCalendar?.submissionCalendar || "{}");
    const calendar = {};
    for (const [ts, count] of Object.entries(rawCal)) {
      const day = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
      calendar[day] = (calendar[day] || 0) + count;
    }

    const topicMap = new Map();
    for (const group of ["fundamental", "intermediate", "advanced"]) {
      for (const t of user.tagProblemCounts?.[group] || []) {
        if (t.problemsSolved > 0) {
          topicMap.set(
            t.tagName,
            Math.max(topicMap.get(t.tagName) || 0, t.problemsSolved),
          );
        }
      }
    }
    const topics = [...topicMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    return {
      solved: total,
      counts,
      summary: `${total} solved`,
      badges: user.badges?.map((b) => b.displayName).filter(Boolean) || [],
      streak: user.userCalendar?.streak || 0,
      activeDays: user.userCalendar?.totalActiveDays || 0,
      calendar,
      topics,
    };
  },

  async GeeksforGeeks() {
    const [htmlRes, subRes] = await Promise.all([
      get("https://www.geeksforgeeks.org/profile/ashrayshetty/"),
      get(
        "https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            handle: "ashrayshetty",
            requestType: "",
            year: "",
            month: "",
          }),
        },
      ),
    ]);
    const html = await htmlRes.text();
    const scoreMatch = html.match(/\\"score\\":(\d+)/);
    const totalMatch = html.match(/\\"total_problems_solved\\":(\d+)/);
    const subJson = await subRes.json();
    const result = subJson.result || {};

    const easy =
      Object.keys(result.Easy || {}).length +
      Object.keys(result.Basic || {}).length +
      Object.keys(result.School || {}).length;
    const medium = Object.keys(result.Medium || {}).length;
    const hard = Object.keys(result.Hard || {}).length;
    const solved = totalMatch ? Number(totalMatch[1]) : easy + medium + hard;
    const score = scoreMatch ? Number(scoreMatch[1]) : null;

    const calendar = {};
    for (const bucket of Object.values(result)) {
      for (const item of Object.values(bucket || {})) {
        const day = item?.user_subtime?.slice(0, 10);
        if (day) calendar[day] = (calendar[day] || 0) + 1;
      }
    }

    return {
      solved,
      counts: [easy, medium, hard],
      score,
      summary: score !== null ? `${solved} solved · ${score} score` : `${solved} solved`,
      calendar,
    };
  },

  async CodeChef() {
    const html = await (
      await get("https://www.codechef.com/users/ashray_shetty")
    ).text();
    const solved = number(
      html.match(/Total Problems Solved:\s*(\d+)/i)?.[1],
    );
    const ratingMatch = html.match(/class=["']rating-number["']>\s*(\d+)/);
    const rating = ratingMatch ? Number(ratingMatch[1]) : null;
    const stars = html
      .match(/class=["']rating-star["']>([\s\S]*?)<\/div>/)?.[1]
      ?.match(/★/g)?.length;
    return {
      solved,
      rating,
      summary: rating ? `${solved} solved · ${rating} rating` : `${solved} solved`,
      badges: stars ? [`${stars}★ CodeChef`] : [],
    };
  },

  async HackerRank() {
    const [badgeRes, histRes] = await Promise.all([
      get("https://www.hackerrank.com/rest/hackers/ashrayshetty306/badges"),
      get(
        "https://www.hackerrank.com/rest/hackers/ashrayshetty306/submission_histories",
      ),
    ]);
    const { models } = await badgeRes.json();
    const history = await histRes.json();
    const badges = (models || [])
      .filter((m) => m.stars > 0 && m.badge_name)
      .map((m) => `${m.badge_name} · ${number(m.stars)}★`);
    const solved = (models || []).reduce((acc, m) => acc + (m.solved || 0), 0);
    const submissions = Object.values(history || {}).reduce(
      (acc, v) => acc + Number(v || 0),
      0,
    );
    return {
      solved,
      submissions,
      badges,
      summary: badges.length
        ? `${badges.length} badges`
        : `${submissions} submissions`,
      calendar: history || {},
    };
  },
};

const rawResults = {};
await Promise.all(
  Object.entries(sources).map(async ([name, load]) => {
    try {
      const data = await load();
      rawResults[name] = data;
      const { calendar, topics, ...publicData } = data;
      snapshot[name] = { ...publicData, date };
    } catch (err) {
      console.warn(name, "keeping previous data:", err.message);
    }
  }),
);

// Merge calendar & compute aggregates
const mergedCalendar = {};
for (const data of Object.values(rawResults)) {
  for (const [day, count] of Object.entries(data.calendar || {})) {
    mergedCalendar[day] = (mergedCalendar[day] || 0) + Number(count || 0);
  }
}

if (Object.keys(mergedCalendar).length > 0) {
  const sortedDays = Object.keys(mergedCalendar).sort();
  let maxStreak = 0;
  let run = 0;
  let prev = null;
  for (const day of sortedDays) {
    const t = new Date(day + "T00:00:00Z").getTime();
    if (prev !== null && t - prev === 86400000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > maxStreak) maxStreak = run;
    prev = t;
  }

  // Current streak ending today or yesterday
  const todayMs = new Date(date + "T00:00:00Z").getTime();
  let currentStreak = 0;
  let cursor = mergedCalendar[date]
    ? todayMs
    : mergedCalendar[new Date(todayMs - 86400000).toISOString().slice(0, 10)]
      ? todayMs - 86400000
      : null;
  while (cursor !== null) {
    const key = new Date(cursor).toISOString().slice(0, 10);
    if (mergedCalendar[key]) {
      currentStreak += 1;
      cursor -= 86400000;
    } else {
      break;
    }
  }

  // Keep last 182 days (26 weeks) for compact heatmap
  const cutoff = new Date(todayMs - 181 * 86400000).toISOString().slice(0, 10);
  const recentCalendar = {};
  for (const [day, count] of Object.entries(mergedCalendar)) {
    if (day >= cutoff) recentCalendar[day] = count;
  }

  snapshot.calendar = recentCalendar;
  snapshot.totalSubmissions = Object.values(mergedCalendar).reduce(
    (a, b) => a + b,
    0,
  );
  snapshot.activeDays = Math.max(
    sortedDays.length,
    rawResults.LeetCode?.activeDays || 0,
  );
  snapshot.maxStreak = Math.max(maxStreak, rawResults.LeetCode?.streak || 0);
  snapshot.currentStreak = currentStreak;
}

if (rawResults.LeetCode?.topics?.length) {
  snapshot.topics = rawResults.LeetCode.topics;
}

const lcCounts = snapshot.LeetCode?.counts || [0, 0, 0];
const gfgCounts = snapshot.GeeksforGeeks?.counts || [0, 0, 0];
snapshot.counts = [
  lcCounts[0] + gfgCounts[0],
  lcCounts[1] + gfgCounts[1],
  lcCounts[2] + gfgCounts[2],
];
snapshot.totalSolved =
  (snapshot.LeetCode?.solved || 0) +
  (snapshot.GeeksforGeeks?.solved || 0) +
  (snapshot.CodeChef?.solved || 0) +
  (snapshot.HackerRank?.solved || 0);
snapshot.date = date;

await writeFile("app/stats.json", JSON.stringify(snapshot, null, 2) + "\n");
