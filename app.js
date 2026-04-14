import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const TEAMS_COLLECTION = "teams";

/** Task 1 — document IDs are fixed so Task 3 updates stay stable. */
const teamDocs = [
  {
    id: "real-madrid",
    teamName: "Real Madrid",
    city: "Madrid",
    country: "Spain",
    topScorers: ["Ronaldo", "Benzema", "Hazard"],
    worldwideFansMillions: 798,
    isNationalTeam: false,
  },
  {
    id: "barcelona",
    teamName: "Barcelona",
    city: "Barcelona",
    country: "Spain",
    topScorers: ["Messi", "Suarez", "Puyol"],
    worldwideFansMillions: 738,
    isNationalTeam: false,
  },
  {
    id: "manchester-united",
    teamName: "Manchester United",
    city: "Manchester",
    country: "England",
    topScorers: ["Cantona", "Rooney", "Ronaldo"],
    worldwideFansMillions: 755,
    isNationalTeam: false,
  },
  {
    id: "manchester-city",
    teamName: "Manchester City",
    city: "Manchester",
    country: "England",
    topScorers: ["Sterling", "Aguero", "Haaland"],
    worldwideFansMillions: 537,
    isNationalTeam: false,
  },
  {
    id: "brazil-national",
    teamName: "Brazil National Team",
    city: "Not applicable",
    country: "Brazil",
    topScorers: ["Ronaldinho", "Cafu", "Bebeto"],
    worldwideFansMillions: 950,
    isNationalTeam: true,
  },
  {
    id: "argentina-national",
    teamName: "Argentina national team",
    city: "Not applicable",
    country: "Argentina",
    topScorers: ["Messi", "Batistuta", "Maradona"],
    worldwideFansMillions: 888,
    isNationalTeam: true,
  },
  {
    id: "atletico-madrid",
    teamName: "Atletico Madrid",
    city: "Madrid",
    country: "Spain",
    topScorers: ["Aguero", "Griezmann", "Torres"],
    worldwideFansMillions: 400,
    isNationalTeam: false,
  },
];

function logSection(title, elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.innerHTML = "";
  const h = document.createElement("h3");
  h.textContent = title;
  el.appendChild(h);
  return el;
}

function appendQueryBlock(root, title) {
  const h = document.createElement("h3");
  h.textContent = title;
  root.appendChild(h);
  const block = document.createElement("div");
  block.className = "query-block";
  root.appendChild(block);
  return block;
}

function renderTeams(container, teams, emptyMessage = "No teams returned.") {
  if (!teams.length) {
    const p = document.createElement("p");
    p.textContent = emptyMessage;
    container.appendChild(p);
    return;
  }
  const ul = document.createElement("ul");
  for (const t of teams) {
    const li = document.createElement("li");
    li.textContent = `${t.teamName} — ${t.city}, ${t.country} — fans: ${t.worldwideFansMillions}M — scorers: ${(t.topScorers || []).join(", ")}${t.color ? ` — colors: home ${t.color.home}, away ${t.color.away}` : ""}`;
    ul.appendChild(li);
  }
  container.appendChild(ul);
}

function snapshotToTeams(snap) {
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function task1SeedTeams() {
  const out = logSection("Task 1 — wrote / updated teams", "task1-output");
  for (const { id, ...data } of teamDocs) {
    await setDoc(doc(db, TEAMS_COLLECTION, id), data);
  }
  const p = document.createElement("p");
  p.textContent = `Saved ${teamDocs.length} documents to "${TEAMS_COLLECTION}".`;
  out.appendChild(p);
}

export async function task2RunQueries() {
  const root = document.getElementById("task2-output");
  root.innerHTML = "";

  const qSpain = query(collection(db, TEAMS_COLLECTION), where("country", "==", "Spain"));
  const snapSpain = await getDocs(qSpain);
  const teamsSpain = snapshotToTeams(snapSpain);
  console.log("All teams in Spain", teamsSpain);
  renderTeams(appendQueryBlock(root, "All teams in Spain"), teamsSpain);

  const qMadridSpain = query(
    collection(db, TEAMS_COLLECTION),
    where("city", "==", "Madrid"),
    where("country", "==", "Spain"),
  );
  const snapMadrid = await getDocs(qMadridSpain);
  const teamsMadrid = snapshotToTeams(snapMadrid);
  console.log("All teams in Madrid, Spain", teamsMadrid);
  renderTeams(appendQueryBlock(root, "All teams in Madrid, Spain"), teamsMadrid);

  const qNational = query(collection(db, TEAMS_COLLECTION), where("isNationalTeam", "==", true));
  const snapNat = await getDocs(qNational);
  const teamsNat = snapshotToTeams(snapNat);
  console.log("All national teams", teamsNat);
  renderTeams(
    appendQueryBlock(root, "All national teams (isNationalTeam === true; easy to extend later)"),
    teamsNat,
  );

  const qNotSpain = query(
    collection(db, TEAMS_COLLECTION),
    where("country", "!=", "Spain"),
    orderBy("country"),
  );
  const snapNotSpain = await getDocs(qNotSpain);
  const teamsNotSpain = snapshotToTeams(snapNotSpain);
  console.log("All teams not in Spain", teamsNotSpain);
  renderTeams(appendQueryBlock(root, "All teams not in Spain"), teamsNotSpain);

  const qNotSpainEngland = query(
    collection(db, TEAMS_COLLECTION),
    where("country", "not-in", ["Spain", "England"]),
  );
  const snapNotSE = await getDocs(qNotSpainEngland);
  const teamsNotSE = snapshotToTeams(snapNotSE);
  console.log("All teams not in Spain or England", teamsNotSE);
  renderTeams(appendQueryBlock(root, "All teams not in Spain or England"), teamsNotSE);

  const qSpainFans = query(
    collection(db, TEAMS_COLLECTION),
    where("country", "==", "Spain"),
    where("worldwideFansMillions", ">", 700),
  );
  const snapSpainFans = await getDocs(qSpainFans);
  const teamsSpainFans = snapshotToTeams(snapSpainFans);
  console.log("Spain + >700M fans", teamsSpainFans);
  renderTeams(appendQueryBlock(root, "Teams in Spain with more than 700M fans"), teamsSpainFans);

  const qFanRange = query(
    collection(db, TEAMS_COLLECTION),
    where("worldwideFansMillions", ">=", 500),
    where("worldwideFansMillions", "<=", 600),
  );
  const snapRange = await getDocs(qFanRange);
  const teamsRange = snapshotToTeams(snapRange);
  console.log("Fans 500M–600M", teamsRange);
  renderTeams(appendQueryBlock(root, "Teams with fans between 500M and 600M (inclusive)"), teamsRange);

  const qRonaldo = query(collection(db, TEAMS_COLLECTION), where("topScorers", "array-contains", "Ronaldo"));
  const snapRon = await getDocs(qRonaldo);
  const teamsRon = snapshotToTeams(snapRon);
  console.log('Top scorer includes "Ronaldo"', teamsRon);
  renderTeams(appendQueryBlock(root, 'Teams where "Ronaldo" is a top scorer'), teamsRon);

  const qStars = query(
    collection(db, TEAMS_COLLECTION),
    where("topScorers", "array-contains-any", ["Ronaldo", "Maradona", "Messi"]),
  );
  const snapStars = await getDocs(qStars);
  const teamsStars = snapshotToTeams(snapStars);
  console.log("Top scorers include Ronaldo, Maradona, or Messi", teamsStars);
  renderTeams(appendQueryBlock(root, "Teams where Ronaldo, Maradona, or Messi is a top scorer"), teamsStars);
}

export async function task3Updates() {
  const out = logSection("Task 3 — updates applied", "task3-output");
  const msgs = [];

  await updateDoc(doc(db, TEAMS_COLLECTION, "real-madrid"), {
    worldwideFansMillions: 811,
    teamName: "Real Madrid FC",
    topScorers: ["Ronaldo", "Benzema", "Crispo"],
  });
  msgs.push("Real Madrid: fans → 811M, name → Real Madrid FC, top scorers without Hazard, with Crispo.");

  await updateDoc(doc(db, TEAMS_COLLECTION, "barcelona"), {
    worldwideFansMillions: 747,
    teamName: "FC Barcelona",
    topScorers: ["Messi", "Suarez", "Deco"],
  });
  msgs.push("Barcelona: fans → 747M, name → FC Barcelona, top scorers without Puyol, with Deco.");

  await updateDoc(doc(db, TEAMS_COLLECTION, "real-madrid"), {
    color: { home: "White", away: "Black" },
  });
  msgs.push("Real Madrid: jersey colors home White, away Black.");

  await updateDoc(doc(db, TEAMS_COLLECTION, "barcelona"), {
    color: { home: "Red", away: "Gold" },
  });
  msgs.push("Barcelona: jersey colors home Red, away Gold.");

  await updateDoc(doc(db, TEAMS_COLLECTION, "real-madrid"), {
    "color.away": "Purple",
  });
  msgs.push("Real Madrid: away jersey → Purple.");

  await updateDoc(doc(db, TEAMS_COLLECTION, "barcelona"), {
    "color.away": "Pink",
  });
  msgs.push("Barcelona: away jersey → Pink.");

  for (const m of msgs) {
    const p = document.createElement("p");
    p.textContent = m;
    out.appendChild(p);
  }

  const verify = await getDocs(
    query(collection(db, TEAMS_COLLECTION), where("teamName", "in", ["Real Madrid FC", "FC Barcelona"])),
  );
  const sub = document.createElement("div");
  sub.innerHTML = "<strong>Verified snapshot (Real Madrid FC & FC Barcelona)</strong>";
  out.appendChild(sub);
  renderTeams(out, snapshotToTeams(verify));
}

function wireButtons() {
  document.getElementById("btn-task1").addEventListener("click", () => {
    task1SeedTeams().catch((e) => console.error(e));
  });
  document.getElementById("btn-task2").addEventListener("click", () => {
    task2RunQueries().catch((e) => console.error(e));
  });
  document.getElementById("btn-task3").addEventListener("click", () => {
    task3Updates().catch((e) => console.error(e));
  });
}

wireButtons();
