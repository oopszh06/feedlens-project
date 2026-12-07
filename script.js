const posts = [
  {
    id: 1,
    image: "tromso-from-above.jpeg",
    category: "Travel",
    title: "A View Above Tromsø",
    description: "A quiet winter view over Tromsø, its harbour and surrounding mountains."
  },
  {
    id: 2,
    image: "sichuan-pepper-chicken.jpeg",
    category: "Food",
    title: "Sichuan Pepper Chicken",
    description: "A home-cooking idea with chicken, potatoes and a numbing Sichuan pepper flavour."
  },
  {
    id: 3,
    image: "climbing-in-leeds.jpeg",
    category: "Lifestyle",
    title: "Indoor Climbing in Leeds",
    description: "A look inside a Leeds climbing gym."
  },
  {
    id: 4,
    image: "leeds-campus-rabbit.jpeg",
    category: "Lifestyle",
    title: "A Rabbit on the Leeds Campus",
    description: "A small wildlife moment among the flowers on campus."
  },
  {
    id: 5,
    image: "quick-dinner-idea.jpeg",
    category: "Food",
    title: "Quick Dinner After a Long Day",
    description: "A simple shared meal made at home."
  },
  {
    id: 6,
    image: "mallorca-blue-coast.jpeg",
    category: "Travel",
    title: "Mallorca’s Blue Coast",
    description: "Clear turquoise water along the coast of Mallorca."
  },
  {
    id: 7,
    image: "montmartre-paris.jpeg",
    category: "Travel",
    title: "A View from Montmartre",
    description: "An afternoon view across Paris from the Montmartre hillside."
  },
  {
    id: 8,
    image: "leeds-cocktail-bar.jpeg",
    category: "Lifestyle",
    title: "An Evening in Leeds",
    description: "A bar setting for an evening out with friends."
  },
  {
    id: 9,
    image: "easy-curry-rice.jpeg",
    category: "Food",
    title: "Easy Curry and Rice",
    description: "A comforting curry and rice idea for an easy meal."
  }
];

const categoryOrder = ["Food", "Travel", "Lifestyle"];
const choices = {};
let currentMode = "similar";

const postGrid = document.querySelector("#post-grid");
const modeDescription = document.querySelector("#mode-description");

const modeButtons = {
  original: document.querySelector("#mode-original"),
  similar: document.querySelector("#mode-similar"),
  variety: document.querySelector("#mode-variety")
};

const scoreElements = {
  Food: document.querySelector("#score-food"),
  Travel: document.querySelector("#score-travel"),
  Lifestyle: document.querySelector("#score-lifestyle")
};

const topElements = {
  Food: document.querySelector("#top-food"),
  Travel: document.querySelector("#top-travel"),
  Lifestyle: document.querySelector("#top-lifestyle")
};

const modeDescriptions = {
  original: "This mode keeps the posts in their original order.",
  similar: "This mode ranks categories with stronger positive signals first.",
  variety: "This mode alternates categories to show a wider mix of posts."
};

function getCategoryScores() {
  const scores = {
    Food: 0,
    Travel: 0,
    Lifestyle: 0
  };

  posts.forEach((post) => {
    const choice = choices[post.id];

    if (choice === "like") scores[post.category] += 2;
    if (choice === "watch") scores[post.category] += 1;
    if (choice === "skip") scores[post.category] -= 1;
  });

  return scores;
}

function getCategoriesByScore(scores) {
  return [...categoryOrder].sort((a, b) => {
    return scores[b] - scores[a] ||
      categoryOrder.indexOf(a) - categoryOrder.indexOf(b);
  });
}

function getVarietyOrder(scores) {
  const categories = getCategoriesByScore(scores);
  const queues = categories.map((category) =>
    posts.filter((post) => post.category === category)
  );

  const mixedPosts = [];

  while (queues.some((queue) => queue.length > 0)) {
    queues.forEach((queue) => {
      if (queue.length > 0) mixedPosts.push(queue.shift());
    });
  }

  return mixedPosts;
}

function getSortedPosts(mode = currentMode) {
  const scores = getCategoryScores();

  if (mode === "original") {
    return [...posts];
  }

  if (mode === "variety") {
    return getVarietyOrder(scores);
  }

  const categories = getCategoriesByScore(scores);

  return [...posts].sort((a, b) => {
    return categories.indexOf(a.category) - categories.indexOf(b.category) ||
      a.id - b.id;
  });
}

function getResponseText(choice) {
  if (choice === "like") return "Liked (+2)";
  if (choice === "watch") return "Watched (+1)";
  if (choice === "skip") return "Skipped (−1)";
  return "";
}

function getPostReason(post, scores) {
  const choice = choices[post.id];

  if (!choice) {
    return `Your responses have not changed the position of ${post.category.toLowerCase()} posts yet.`;
  }

  if (currentMode === "original") {
    return `${getResponseText(choice)}. Original order keeps the posts in their starting sequence.`;
  }

  if (currentMode === "variety") {
    return `${getResponseText(choice)}. Variety mode rotates categories so one category is less likely to fill the feed.`;
  }

  return `${getResponseText(choice)}. The ${post.category} category signal is ${scores[post.category]}; similar mode ranks categories with stronger signals earlier.`;
}

  function renderComparison() {
  const results = document.querySelector("#comparison-results");
  if (!results) return;

  const modes = [
    { id: "original", label: "Original order" },
    { id: "similar", label: "More like what I enjoy" },
    { id: "variety", label: "Show me more variety" }
  ];

  const originalTopIds = new Set(
    getSortedPosts("original").slice(0, 3).map((post) => post.id)
  );

  results.innerHTML = `
    <div class="comparison-grid">
      ${modes.map((mode) => {
        const firstThree = getSortedPosts(mode.id).slice(0, 3);
        const counts = { Food: 0, Travel: 0, Lifestyle: 0 };

        firstThree.forEach((post) => {
          counts[post.category] += 1;
        });

        const categoryCount =
          Object.values(counts).filter((count) => count > 0).length;

        const changedPosts = firstThree.filter(
          (post) => !originalTopIds.has(post.id)
        ).length;

        return `
          <article class="comparison-card">
            <h4>${mode.label}</h4>
            <ol>
              ${firstThree.map((post) =>
                `<li><strong>${post.category}</strong> — ${post.title}</li>`
              ).join("")}
            </ol>
            <p>
              Category mix: Food ${counts.Food},
              Travel ${counts.Travel},
              Lifestyle ${counts.Lifestyle}
            </p>
            <p>Different categories represented: ${categoryCount} of 3</p>
            <p>Posts changed from the original top three: ${changedPosts} of 3</p>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

function refreshVisibleComparison() {
  const results = document.querySelector("#comparison-results");

  if (results && !results.hidden) {
    renderComparison();
  }
}
function updateModeButtons() {

    Object.entries(modeButtons).forEach(([mode, button]) => {
    if (!button) return;

    const isActive = mode === currentMode;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (modeDescription) {
    modeDescription.textContent = modeDescriptions[currentMode];
  }
}

function updateScores(scores) {
  categoryOrder.forEach((category) => {
    if (scoreElements[category]) {
      scoreElements[category].textContent = scores[category];
    }
  });
}

function updateTopThree(sortedPosts) {
  const firstThree = sortedPosts.slice(0, 3);
  const counts = {
    Food: 0,
    Travel: 0,
    Lifestyle: 0
  };

  firstThree.forEach((post) => {
    counts[post.category] += 1;
  });

  categoryOrder.forEach((category) => {
    if (topElements[category]) {
      topElements[category].textContent = counts[category];
    }
  });

  const summary = document.querySelector("#top-three-summary");

  if (summary) {
    summary.textContent =
      `Top three by category — Food: ${counts.Food}, ` +
      `Travel: ${counts.Travel}, Lifestyle: ${counts.Lifestyle}.`;
  }
}

function renderPosts() {
  if (!postGrid) return;

  const scores = getCategoryScores();
  const sortedPosts = getSortedPosts();

  updateScores(scores);
  updateTopThree(sortedPosts);

  postGrid.innerHTML = sortedPosts.map((post) => {
    const selectedChoice = choices[post.id] || "";

    return `
      <article class="post-card">
        <img
          class="post-image"
          src="images/${post.image}"
          alt="${post.title}"
          loading="lazy"
        >

        <div class="post-content">
          <p class="post-category">${post.category}</p>
          <h3 class="post-title">${post.title}</h3>
          <p class="post-description">${post.description}</p>

          <div class="response-buttons">
            <button
              class="choice-button ${selectedChoice === "like" ? "selected" : ""}"
              type="button"
              data-post-id="${post.id}"
              data-choice="like"
              aria-pressed="${selectedChoice === "like"}"
            >Like +2</button>

            <button
              class="choice-button ${selectedChoice === "watch" ? "selected" : ""}"
              type="button"
              data-post-id="${post.id}"
              data-choice="watch"
              aria-pressed="${selectedChoice === "watch"}"
            >Watch +1</button>

            <button
              class="choice-button ${selectedChoice === "skip" ? "selected" : ""}"
              type="button"
              data-post-id="${post.id}"
              data-choice="skip"
              aria-pressed="${selectedChoice === "skip"}"
            >Skip −1</button>
          </div>

          <p class="response-note">${getPostReason(post, scores)}</p>
        </div>
      </article>
    `;
  }).join("");
}

Object.entries(modeButtons).forEach(([mode, button]) => {
  if (!button) return;

  button.addEventListener("click", () => {
    currentMode = mode;
    updateModeButtons();
    renderPosts();
  });
});

if (postGrid) {
  postGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-choice][data-post-id]");
    if (!button) return;

    const postId = Number(button.dataset.postId);
    choices[postId] = button.dataset.choice;
    renderPosts();
    refreshVisibleComparison();
  });
}
function exportExperimentCSV() {
  const modes = ["original", "similar", "variety"];
  const rankings = {};
  const topThree = {};

  modes.forEach((mode) => {
    const orderedPosts = getSortedPosts(mode);

    rankings[mode] = new Map(
      orderedPosts.map((post, index) => [post.id, index + 1])
    );

    topThree[mode] = new Set(
      orderedPosts.slice(0, 3).map((post) => post.id)
    );
  });

  const scores = getCategoryScores();

  const headers = [
    "post_id",
    "title",
    "category",
    "response",
    "response_points",
    "category_signal",
    "rank_original",
    "original_top_3",
    "rank_similarity",
    "similarity_top_3",
    "rank_variety",
    "variety_top_3"
  ];

  const rows = posts.map((post) => {
    const response = choices[post.id] || "no response";
    const points = { like: 2, watch: 1, skip: -1 };

    return [
      post.id,
      post.title,
      post.category,
      response,
      points[response] ?? 0,
      scores[post.category],
      rankings.original.get(post.id),
      topThree.original.has(post.id),
      rankings.similar.get(post.id),
      topThree.similar.has(post.id),
      rankings.variety.get(post.id),
      topThree.variety.has(post.id)
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "feedlens-experiment-data.csv";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const exportButton = document.querySelector("#export-button");

if (exportButton) {
  exportButton.addEventListener("click", exportExperimentCSV);
}
const compareButton = document.querySelector("#compare-button");

if (compareButton) {
  compareButton.addEventListener("click", () => {
    const results = document.querySelector("#comparison-results");
    if (!results) return;

    results.hidden = false;
    renderComparison();
  });
}
const resetButton = document.querySelector("#reset-button");

if (resetButton) {
  resetButton.addEventListener("click", () => {
    Object.keys(choices).forEach((postId) => delete choices[postId]);
    currentMode = "original";
    updateModeButtons();
    renderPosts();
    refreshVisibleComparison();
  });
}

updateModeButtons();
renderPosts();
const sampleTab = document.querySelector("#tab-sample");
const personalTab = document.querySelector("#tab-personal");
const sampleSection = document.querySelector("#sample-mode");
const personalSection = document.querySelector("#personal-mode");

function setProjectMode(mode) {
  const showPersonal = mode === "personal";

  sampleSection.hidden = showPersonal;
  personalSection.hidden = !showPersonal;

  sampleTab.classList.toggle("is-active", !showPersonal);
  personalTab.classList.toggle("is-active", showPersonal);

  sampleTab.setAttribute("aria-selected", String(!showPersonal));
  personalTab.setAttribute("aria-selected", String(showPersonal));
}

sampleTab.addEventListener("click", () => {
  setProjectMode("sample");
});

personalTab.addEventListener("click", () => {
  setProjectMode("personal");
});

setProjectMode("sample");
const personalBody = document.querySelector("#personal-post-rows");
const targetMixFields = document.querySelector("#target-mix-fields");

function addPersonalPostRow(data = {}) {
  const row = document.createElement("tr");
  const fields = [
    ["title", "Post title", "text"],
    ["category", "Category", "text"],
    ["views", "Views", "number"],
    ["likes", "Likes", "number"],
    ["saves", "Saves", "number"],
    ["comments", "Comments", "number"]
  ];

  fields.forEach(([key, label, type]) => {
    const cell = document.createElement("td");
    cell.dataset.label = label;

    const input = document.createElement("input");
    input.className = "post-field";
    input.dataset.field = key;
    input.setAttribute("aria-label", label);
    input.type = type;
    input.value = data[key] ?? "";

    if (type === "number") {
      input.min = "0";
      input.step = "1";
    } else {
      input.placeholder = key === "title" ? "Post title" : "e.g. Travel";
    }

    cell.append(input);
    row.append(cell);
  });

  const removeCell = document.createElement("td");
  removeCell.className = "remove-cell";

  const removeButton = document.createElement("button");
  removeButton.className = "remove-row";
  removeButton.type = "button";
  removeButton.textContent = "×";
  removeButton.setAttribute("aria-label", "Remove this post");

  removeCell.append(removeButton);
  row.append(removeCell);
  personalBody.append(row);
}

function refreshTargetMixFields() {
  const previousTargets = {};

  targetMixFields.querySelectorAll("input").forEach((input) => {
    previousTargets[input.dataset.category] = input.value;
  });

  const categories = [
    ...new Set(
      [...personalBody.querySelectorAll('[data-field="category"]')]
        .map((input) => input.value.trim())
        .filter(Boolean)
    )
  ];

  targetMixFields.innerHTML = "";

  categories.forEach((category) => {
    const label = document.createElement("label");
    label.className = "target-field";

    const name = document.createElement("span");
    name.textContent = category;

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "100";
    input.step = "1";
    input.dataset.category = category;
    input.setAttribute("aria-label", `Target percentage for ${category}`);
    input.value = previousTargets[category] || "";

    label.append(name, input);
    targetMixFields.append(label);
  });

  updateTargetTotal();
}

function updateTargetTotal() {
  const total = [
    ...targetMixFields.querySelectorAll("input")
  ].reduce((sum, input) => sum + (Number(input.value) || 0), 0);

  document.querySelector("#target-total").textContent =
    `Target total: ${total}% — should equal 100%`;
}

document.querySelector("#add-post-row").addEventListener("click", () => {
  addPersonalPostRow();
});

document.querySelector("#load-demo-data").addEventListener("click", () => {
  const demoPosts = [
    { title: "Venice shop visit", category: "Travel", views: 4200, likes: 310, saves: 185, comments: 42 },
    { title: "A week of outfits", category: "Lifestyle", views: 920, likes: 68, saves: 21, comments: 8 },
    { title: "Dinner at home", category: "Food", views: 1150, likes: 89, saves: 74, comments: 11 },
    { title: "A day in Venice", category: "Travel", views: 2800, likes: 205, saves: 126, comments: 26 },
    { title: "Study abroad routine", category: "Lifestyle", views: 760, likes: 54, saves: 19, comments: 5 }
  ];

  personalBody.innerHTML = "";
  demoPosts.forEach(addPersonalPostRow);
  refreshTargetMixFields();

  targetMixFields.querySelectorAll("input").forEach((input) => {
    const defaults = { Travel: 35, Lifestyle: 35, Food: 30 };
    if (defaults[input.dataset.category] !== undefined) {
      input.value = defaults[input.dataset.category];
    }
  });

  updateTargetTotal();
});

document.querySelector("#clear-personal-data").addEventListener("click", () => {
  personalBody.innerHTML = "";
  refreshTargetMixFields();
  document.querySelector("#personal-results").hidden = true;
});

personalBody.addEventListener("click", (event) => {
  if (event.target.closest(".remove-row")) {
    event.target.closest("tr").remove();
    refreshTargetMixFields();
  }
});

personalBody.addEventListener("change", (event) => {
  if (event.target.matches('[data-field="category"]')) {
    refreshTargetMixFields();
  }
});

targetMixFields.addEventListener("input", updateTargetTotal);

addPersonalPostRow();
addPersonalPostRow();
addPersonalPostRow();
refreshTargetMixFields();
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

document.querySelector("#analyse-button").addEventListener("click", () => {
  const error = document.querySelector("#personal-error");
  const results = document.querySelector("#personal-results");
  error.textContent = "";
  results.hidden = true;

  const posts = [...personalBody.querySelectorAll("tr")].map((row) => {
    const getValue = (field) =>
      row.querySelector(`[data-field="${field}"]`).value.trim();

    return {
      title: getValue("title"),
      category: getValue("category"),
      views: Number(getValue("views")),
      likes: Number(getValue("likes")),
      saves: Number(getValue("saves")),
      comments: Number(getValue("comments"))
    };
  });

  if (posts.length === 0) {
    error.textContent = "Add at least one post before analysing.";
    return;
  }

  const hasMissingData = posts.some((post) =>
    !post.title ||
    !post.category ||
    !Number.isFinite(post.views) ||
    post.views <= 0 ||
    !Number.isFinite(post.likes) ||
    post.likes < 0 ||
    !Number.isFinite(post.saves) ||
    post.saves < 0 ||
    !Number.isFinite(post.comments) ||
    post.comments < 0
  );

  if (hasMissingData) {
    error.textContent =
      "Complete every post row. Views must be above 0; other metrics cannot be negative.";
    return;
  }

  const targets = Object.fromEntries(
    [...targetMixFields.querySelectorAll("input")].map((input) => [
      input.dataset.category,
      Number(input.value)
    ])
  );

  const targetTotal = Object.values(targets).reduce(
    (sum, value) => sum + value,
    0
  );

  if (
    Object.keys(targets).length === 0 ||
    Object.values(targets).some((value) => !Number.isFinite(value) || value < 0) ||
    targetTotal !== 100
  ) {
    error.textContent =
      "Enter a target percentage for every category. The total must equal 100%.";
    return;
  }

  const excludeOutlier = document.querySelector("#exclude-outlier").checked;
  let excludedPost = null;
  let analysedPosts = [...posts];

  if (excludeOutlier && posts.length > 1) {
    excludedPost = [...posts].sort((a, b) =>
      (b.likes + b.saves + b.comments) / b.views -
      (a.likes + a.saves + a.comments) / a.views
    )[0];

    analysedPosts = posts.filter((post) => post !== excludedPost);
  }

  const categoryStats = {};

  analysedPosts.forEach((post) => {
    if (!categoryStats[post.category]) {
      categoryStats[post.category] = {
        posts: 0,
        views: 0,
        interactions: 0
      };
    }

    categoryStats[post.category].posts += 1;
    categoryStats[post.category].views += post.views;
    categoryStats[post.category].interactions +=
      post.likes + post.saves + post.comments;
  });

  const totalInteractions = Object.values(categoryStats).reduce(
    (sum, category) => sum + category.interactions,
    0
  );

  const categoryRows = Object.keys(targets)
  .map((category) => {
    const stats = categoryStats[category] || {
      posts: 0,
      views: 0,
      interactions: 0
    };

    const actualPostMix = stats.posts / analysedPosts.length * 100;
    const engagementRate = stats.views
      ? stats.interactions / stats.views * 100
      : null;
    const interactionShare = totalInteractions
      ? stats.interactions / totalInteractions * 100
      : 0;
    const target = targets[category];
    const difference = actualPostMix - target;

    return `
      <tr>
        <th scope="row">${escapeHTML(category)}</th>
        <td>${stats.posts}</td>
        <td>${actualPostMix.toFixed(1)}%</td>
        <td>${engagementRate === null ? "—" : `${engagementRate.toFixed(1)}%`}</td>
        <td>${interactionShare.toFixed(1)}%</td>
        <td>${target.toFixed(1)}%</td>
        <td>${difference > 0 ? "+" : ""}${difference.toFixed(1)} pp</td>
      </tr>
    `;
  })
  .join("");
const mixDifferences = Object.keys(targets).map((category) => {
  const stats = categoryStats[category] || { posts: 0 };
  const actualPostMix = stats.posts / analysedPosts.length * 100;

  return {
    category,
    difference: actualPostMix - targets[category]
  };
});

const aboveTarget = mixDifferences.filter((item) => item.difference > 0.05);
const belowTarget = mixDifferences.filter((item) => item.difference < -0.05);

const aboveText = aboveTarget.length
  ? `Above target: ${aboveTarget.map((item) =>
      `${escapeHTML(item.category)} +${item.difference.toFixed(1)} pp`
    ).join(", ")}.`
  : "No categories are above target.";

const belowText = belowTarget.length
  ? `Below target: ${belowTarget.map((item) =>
      `${escapeHTML(item.category)} ${item.difference.toFixed(1)} pp`
    ).join(", ")}.`
  : "No categories are below target.";

const mixSummary = `${aboveText} ${belowText}`;
results.innerHTML = `
  <h3>Your content mix analysis</h3>
  <p>
    Analysed ${analysedPosts.length} post${analysedPosts.length === 1 ? "" : "s"}.
    Actual post mix is compared with your target. Engagement rate and interaction
    share are shown separately.
  </p>
  <p class="mix-summary">${mixSummary}</p>
  ${
    excludedPost
      ? `<p>Excluded the highest-engagement-rate post: <strong>${escapeHTML(excludedPost.title)}</strong>.</p>`
      : ""
  }
  <div class="table-scroll">
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Posts</th>
          <th>Actual post mix</th>
          <th>Engagement rate</th>
          <th>Interaction share</th>
          <th>Target post mix</th>
          <th>Difference</th>
        </tr>
      </thead>
      <tbody>${categoryRows}</tbody>
    </table>
  </div>
 <button type="button" id="download-personal-csv">
  Download this analysis as CSV
</button>
<div class="analysis-history">
  <h4>Saved reviews</h4>
  <button type="button" id="save-analysis-snapshot">Save this analysis</button>
  <button type="button" id="clear-analysis-history">Clear saved reviews</button>
  <div id="analysis-history-list"></div>
</div>
  <p class="results-note">
    Difference = actual post mix minus target post mix. A positive value means
    you posted more in that category than planned. Engagement figures describe
    the data you entered; they do not predict platform reach or explain why a
    post performed as it did.
  </p>
`;
const ANALYSIS_HISTORY_KEY = "feedlens-analysis-history-v1";
const historyList = results.querySelector("#analysis-history-list");
const saveSnapshotButton = results.querySelector("#save-analysis-snapshot");
const clearHistoryButton = results.querySelector("#clear-analysis-history");

const readAnalysisHistory = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(ANALYSIS_HISTORY_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
};

const renderAnalysisHistory = () => {
  const history = readAnalysisHistory();
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.textContent = "No saved reviews yet.";
    return;
  }

  history.forEach((entry) => {
    const details = document.createElement("details");
    const date = document.createElement("summary");
    date.textContent = entry.savedAt;

    const note = document.createElement("p");
    note.textContent = entry.summary;

    const tableWrap = document.createElement("div");
    tableWrap.className = "table-scroll";

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>Category</th>
          <th>Posts</th>
          <th>Actual post mix</th>
          <th>Engagement rate</th>
          <th>Interaction share</th>
          <th>Target post mix</th>
          <th>Difference</th>
        </tr>
      </thead>
      <tbody>${entry.rows}</tbody>
    `;

    tableWrap.append(table);
    details.append(date, note, tableWrap);
    historyList.append(details);
  });
};

renderAnalysisHistory();

saveSnapshotButton.addEventListener("click", () => {
  const history = readAnalysisHistory();

  history.unshift({
    savedAt: new Date().toLocaleString(),
    summary: mixSummary,
    rows: categoryRows
  });

  localStorage.setItem(
    ANALYSIS_HISTORY_KEY,
    JSON.stringify(history.slice(0, 10))
  );

  renderAnalysisHistory();
});

clearHistoryButton.addEventListener("click", () => {
  localStorage.removeItem(ANALYSIS_HISTORY_KEY);
  renderAnalysisHistory();
});
const downloadButton = results.querySelector("#download-personal-csv");

downloadButton.addEventListener("click", () => {
  const csvRows = [
    [
      "Included in comparison",
      "Post title",
      "Category",
      "Views",
      "Likes",
      "Saves",
      "Comments",
      "Post engagement rate (%)",
      "Category post count",
      "Actual post mix (%)",
      "Category engagement rate (%)",
      "Category interaction share (%)",
      "Target post mix (%)",
      "Difference (pp)"
    ]
  ];

  const csvCell = (value, isText = false) => {
    let text = String(value ?? "");

    if (isText && /^[=+\-@]/.test(text)) {
      text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  posts.forEach((post) => {
    const stats = categoryStats[post.category] || {
      posts: 0,
      views: 0,
      interactions: 0
    };

    const postInteractions = post.likes + post.saves + post.comments;
    const postEngagementRate = postInteractions / post.views * 100;
    const actualPostMix = stats.posts / analysedPosts.length * 100;
    const categoryEngagementRate = stats.views
      ? stats.interactions / stats.views * 100
      : "";
    const interactionShare = totalInteractions
      ? stats.interactions / totalInteractions * 100
      : 0;
    const target = targets[post.category] ?? 0;
    const difference = actualPostMix - target;

    csvRows.push([
      analysedPosts.includes(post) ? "Yes" : "No",
      post.title,
      post.category,
      post.views,
      post.likes,
      post.saves,
      post.comments,
      postEngagementRate.toFixed(1),
      stats.posts,
      actualPostMix.toFixed(1),
      categoryEngagementRate === "" ? "" : categoryEngagementRate.toFixed(1),
      interactionShare.toFixed(1),
      target.toFixed(1),
      difference.toFixed(1)
    ]);
  });

  const csvContent =
    "\uFEFF" +
    csvRows
      .map((row) =>
        row.map((value, index) =>
          csvCell(value, index === 1 || index === 2)
        ).join(",")
      )
      .join("\r\n");

  const file = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "feedlens-personal-analysis.csv";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
  results.hidden = false;
  results.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
const PERSONAL_DRAFT_KEY = "feedlens-personal-draft-v1";

function savePersonalDraft() {
  const savedPosts = [...personalBody.querySelectorAll("tr")].map((row) => {
    const post = {};

    row.querySelectorAll("[data-field]").forEach((input) => {
      post[input.dataset.field] = input.value;
    });

    return post;
  });

  const savedTargets = Object.fromEntries(
    [...targetMixFields.querySelectorAll("input")].map((input) => [
      input.dataset.category,
      input.value
    ])
  );

  try {
    localStorage.setItem(
      PERSONAL_DRAFT_KEY,
      JSON.stringify({ posts: savedPosts, targets: savedTargets })
    );
  } catch (error) {
    console.warn("Could not save the personal draft in this browser.", error);
  }
}

function restorePersonalDraft() {
  let draft;

  try {
    draft = JSON.parse(localStorage.getItem(PERSONAL_DRAFT_KEY) || "null");
  } catch (error) {
    localStorage.removeItem(PERSONAL_DRAFT_KEY);
    return;
  }

  if (!draft || !Array.isArray(draft.posts)) return;

  personalBody.innerHTML = "";
  draft.posts.forEach(addPersonalPostRow);

  if (draft.posts.length === 0) {
    addPersonalPostRow();
    addPersonalPostRow();
    addPersonalPostRow();
  }

  refreshTargetMixFields();

  const savedTargets = draft.targets || {};

  targetMixFields.querySelectorAll("input").forEach((input) => {
    if (savedTargets[input.dataset.category] !== undefined) {
      input.value = savedTargets[input.dataset.category];
    }
  });

  updateTargetTotal();
}

personalBody.addEventListener("input", savePersonalDraft);
personalBody.addEventListener("change", savePersonalDraft);
personalBody.addEventListener("click", savePersonalDraft);
targetMixFields.addEventListener("input", savePersonalDraft);

document.querySelector("#add-post-row").addEventListener("click", savePersonalDraft);
document.querySelector("#load-demo-data").addEventListener("click", savePersonalDraft);

document.querySelector("#clear-personal-data").addEventListener("click", () => {
  localStorage.removeItem(PERSONAL_DRAFT_KEY);
});

restorePersonalDraft();