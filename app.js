const parties = {
  Labour: {
    factions: ["Soft Left", "Trade Union", "Progressive", "Blue Labour"],
    structure: [
      "National Executive Committee alignment",
      "Parliamentary Labour Party trust",
      "Constituency Labour Party activism",
      "Labour councillor network"
    ],
    likelyRole: "Opposition"
  },
  Conservative: {
    factions: ["One Nation", "Traditionalist", "Free Market", "Red Wall"],
    structure: [
      "1922 Committee standing",
      "Conservative Campaign HQ access",
      "Constituency Association confidence",
      "Council leader network"
    ],
    likelyRole: "Government"
  },
  "Liberal Democrat": {
    factions: ["Social Liberal", "Orange Book", "Federalist", "Community Politics"],
    structure: [
      "Federal Board influence",
      "Parliamentary party profile",
      "Local campaign machine",
      "Policy committee leverage"
    ],
    likelyRole: "Third Party"
  },
  SNP: {
    factions: ["Gradualist", "Fundamentalist", "Social Democrat", "Green-leaning"],
    structure: [
      "National conference delegates",
      "Holyrood group trust",
      "Westminster group discipline",
      "Local branch momentum"
    ],
    likelyRole: "Devolved government"
  }
};

const institutionsTemplate = {
  Parliament: ["Commons speech record", "Select committee seniority", "House of Lords relationships"],
  Cabinet: ["Prime Minister confidence", "Treasury credibility", "Cabinet collective discipline"],
  "Shadow Cabinet": ["Leader of Opposition trust", "Shadow brief expertise", "Media attack effectiveness"],
  Holyrood: ["MSP alliance strength", "Committee amendment success", "Cross-party Scottish deals"],
  Senedd: ["Welsh policy coordination", "Committee contribution", "Intergovernmental negotiation"],
  Stormont: ["Power-sharing credibility", "Cross-community respect", "Executive stability"],
  "London Assembly": ["Mayor scrutiny impact", "Transport policy voice", "Borough coalition links"]
};

const events = [
  {
    text: "A major cost-of-living bill reaches second reading. Whips want loyalty, but your constituency wants stronger welfare measures.",
    choices: [
      { text: "Back leadership line fully", delta: { influence: +2, media: -1, party: +2, parliament: +1 } },
      { text: "Negotiate amendments then support", delta: { influence: +1, media: +1, party: +1, parliament: +2 } },
      { text: "Rebel publicly", delta: { influence: -1, media: +2, party: -2, parliament: +1 } }
    ]
  },
  {
    text: "A reshuffle looms. You can court a Cabinet/Shadow Cabinet promotion by focusing on one policy brief.",
    choices: [
      { text: "Economy and Treasury brief", delta: { influence: +2, media: +1, cabinet: +2 } },
      { text: "Home affairs and justice", delta: { influence: +1, media: +2, cabinet: +1 } },
      { text: "Devolution and constitutional reform", delta: { influence: +1, media: +1, devolved: +3 } }
    ]
  },
  {
    text: "Your party conference turns tense over constitutional reform and Lords changes.",
    choices: [
      { text: "Advocate elected second chamber", delta: { influence: +1, media: +2, party: -1 } },
      { text: "Defend incremental reform", delta: { influence: +2, media: 0, party: +1 } },
      { text: "Broker a compromise motion", delta: { influence: +3, media: +1, party: +2 } }
    ]
  },
  {
    text: "A transport funding dispute hits London, Cardiff, Edinburgh, and Belfast simultaneously.",
    choices: [
      { text: "Champion an English-focused package", delta: { influence: +1, media: +1, devolved: -2 } },
      { text: "Push a four-nation settlement", delta: { influence: +2, media: +2, devolved: +3 } },
      { text: "Stay neutral and await Treasury", delta: { influence: -1, media: -1, cabinet: +1 } }
    ]
  }
];

const state = {
  started: false,
  month: 0,
  term: 1,
  role: "Backbencher",
  influence: 10,
  media: 10,
  partySupport: 10,
  parliamentSupport: 10,
  cabinetTrack: 0,
  devolvedTrack: 0,
  agenda: [
    "Constituency jobs and public services",
    "Constitutional settlement between Westminster and devolved governments",
    "Public transport and energy security",
    "NHS waiting list reduction"
  ]
};

const refs = {
  name: document.getElementById("name"),
  party: document.getElementById("party"),
  nation: document.getElementById("nation"),
  faction: document.getElementById("faction"),
  startBtn: document.getElementById("start-btn"),
  status: document.getElementById("status"),
  dashboard: document.getElementById("dashboard"),
  term: document.getElementById("term"),
  role: document.getElementById("role"),
  influence: document.getElementById("influence"),
  media: document.getElementById("media"),
  institutions: document.getElementById("institutions"),
  partyStructure: document.getElementById("party-structure"),
  agenda: document.getElementById("agenda"),
  eventText: document.getElementById("event-text"),
  choices: document.getElementById("choices"),
  log: document.getElementById("log")
};

function bootstrapForm() {
  Object.keys(parties).forEach((party) => {
    const opt = document.createElement("option");
    opt.value = party;
    opt.textContent = party;
    refs.party.append(opt);
  });

  ["England", "Scotland", "Wales", "Northern Ireland"].forEach((nation) => {
    const opt = document.createElement("option");
    opt.value = nation;
    opt.textContent = nation;
    refs.nation.append(opt);
  });

  refs.party.addEventListener("change", syncFactions);
  syncFactions();
}

function syncFactions() {
  refs.faction.innerHTML = "";
  parties[refs.party.value].factions.forEach((faction) => {
    const opt = document.createElement("option");
    opt.value = faction;
    opt.textContent = faction;
    refs.faction.append(opt);
  });
}

function startCareer() {
  const name = refs.name.value.trim() || "Unnamed Politician";
  state.started = true;
  state.name = name;
  state.party = refs.party.value;
  state.nation = refs.nation.value;
  state.faction = refs.faction.value;
  refs.status.textContent = `${name} enters politics through the ${state.party} in ${state.nation}, aligned with the ${state.faction} tendency.`;
  refs.dashboard.classList.remove("hidden");
  renderStatic();
  renderTurn();
}

function renderStatic() {
  refs.partyStructure.innerHTML = "";
  parties[state.party].structure.forEach((line) => {
    const card = document.createElement("article");
    card.innerHTML = `<h4>${line}</h4><p>Current standing: <strong>${state.partySupport}/20</strong></p>`;
    refs.partyStructure.append(card);
  });

  refs.institutions.innerHTML = "";
  Object.entries(institutionsTemplate).forEach(([name, details]) => {
    const card = document.createElement("article");
    card.innerHTML = `<h4>${name}</h4><ul>${details.map((d) => `<li>${d}</li>`).join("")}</ul>`;
    refs.institutions.append(card);
  });

  refs.agenda.innerHTML = "";
  state.agenda.forEach((goal) => {
    const item = document.createElement("li");
    item.textContent = goal;
    refs.agenda.append(item);
  });
}

function renderTurn() {
  if (!state.started) return;
  state.month += 1;
  if (state.month > 12) {
    state.month = 1;
    state.term += 1;
  }

  updateRole();
  refs.term.textContent = `Parliament ${state.term}, Month ${state.month}`;
  refs.role.textContent = `${state.role} (${parties[state.party].likelyRole})`;
  refs.influence.textContent = `${state.influence}/20 (Party: ${state.partySupport}/20, Commons: ${state.parliamentSupport}/20)`;
  refs.media.textContent = `${state.media}/20`;

  const event = events[Math.floor(Math.random() * events.length)];
  refs.eventText.textContent = event.text;
  refs.choices.innerHTML = "";

  event.choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = choice.text;
    btn.addEventListener("click", () => applyChoice(choice));
    refs.choices.append(btn);
  });
}

function updateRole() {
  if (state.cabinetTrack >= 8 && state.influence >= 14) {
    state.role = parties[state.party].likelyRole === "Government" ? "Cabinet Minister" : "Shadow Cabinet Minister";
  } else if (state.devolvedTrack >= 7) {
    state.role = `Devolution Lead (${state.nation})`;
  } else if (state.influence >= 12) {
    state.role = "Select Committee Chair";
  } else {
    state.role = "Backbencher";
  }
}

function applyChoice(choice) {
  state.influence = clamp(state.influence + (choice.delta.influence || 0));
  state.media = clamp(state.media + (choice.delta.media || 0));
  state.partySupport = clamp(state.partySupport + (choice.delta.party || 0));
  state.parliamentSupport = clamp(state.parliamentSupport + (choice.delta.parliament || 0));
  state.cabinetTrack = clamp(state.cabinetTrack + (choice.delta.cabinet || 0));
  state.devolvedTrack = clamp(state.devolvedTrack + (choice.delta.devolved || 0));

  const entry = document.createElement("li");
  entry.textContent = `T${state.term} M${state.month}: ${choice.text} | Influence ${state.influence}, Party ${state.partySupport}, Devolved ${state.devolvedTrack}, Cabinet ${state.cabinetTrack}`;
  refs.log.prepend(entry);
  renderTurn();
}

function clamp(v) {
  return Math.max(0, Math.min(20, v));
}

bootstrapForm();
refs.startBtn.addEventListener("click", startCareer);
