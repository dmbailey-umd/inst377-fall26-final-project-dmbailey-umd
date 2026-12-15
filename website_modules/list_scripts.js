const rankings = [
  ["S", 0.10],
  ["A", 0.30],
  ["B", 0.60],
  ["C", 0.85],
  ["D", 1.00]
];

const minimum_matches = 100;

async function get_json(url) {
  const website_response = await fetch(url);
  const website_data = await website_response.json();

  return website_data;
}

async function load_heroes() {
  return await get_json("/api/heroes");
}

async function load_notes() {
  return await get_json("/api/notes");
}

async function save_notes(heroId, heroName, note) {
  const website_response = await fetch("/api/notes", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({
      heroId: heroId,
      heroName: heroName,
      note: note
    })
  });

  return await website_response.json();
}

function games(input) {
  if (input.matches !== undefined && input.matches !== null) {
    return input.matches;
  }

  return input.wins + input.losses;
}

function percentages(input) {
  return (input * 100).toFixed(2) + "%";
}

function get_image(input) {
  const images = input.images || {};

  if (images.icon_hero_card) {
    return images.icon_hero_card;
  }

  if (images.icon_image_small) {
    return images.icon_image_small;
  }

  if (images.icon_image_small_webp) {
    return images.icon_image_small_webp;
  }

  return "";
}

function build_rows(assets, stats, keys) {
  const maps = new Map();

  for (let i = 0; i < assets.length; i++) {
    maps.set(assets[i].id, assets[i]);
  }

  let matches = 0;

  for (let i = 0; i < stats.length; i++) {
    matches = matches + games(stats[i]);
  }

  if (matches === 0) {
    matches = 1;
  }

  const rows = [];

  for (let i = 0; i < stats.length; i++) {
    const stat = stats[i];
    const asset = maps.get(stat[keys]);

    if (!asset) {
      continue;
    }

    const counts = games(stat);

    if (counts < minimum_matches) {
      continue;
    }

    const win_rate = stat.wins / (stat.wins + stat.losses);
    const pick_rate = counts / matches;

    const row = {
      id: asset.id,
      name: asset.name,
      images: asset.images,
      wins: stat.wins,
      losses: stat.losses,
      games: counts,
      winRate: win_rate,
      pickRate: pick_rate
    };

    rows.push(row);
  }

  rows.sort(function(a, b) {
    return b.winRate - a.winRate;
  });

  for (let i = 0; i < rows.length; i++) {
    const positions = (i + 1) / rows.length;

    for (let j = 0; j < rankings.length; j++) {
      if (positions <= rankings[j][1]) {
        rows[i].tier = rankings[j][0];
        break;
      }
    }
  }

  return rows;
}

function build_tables(elements, rows) {
  let tableHTML = "";

  tableHTML += "<table>";
  tableHTML += "<tr>";
  tableHTML += "<th>Name</th>";
  tableHTML += "<th>Tier</th>";
  tableHTML += "<th>Win Rate</th>";
  tableHTML += "<th>Pick Rate</th>";
  tableHTML += "<th>Win-Loss</th>";
  tableHTML += "</tr>";

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    tableHTML += "<tr>";
    tableHTML += "<td>" + row.name + "</td>";
    tableHTML += "<td>" + row.tier + "</td>";
    tableHTML += "<td>" + percentages(row.winRate) + "</td>";
    tableHTML += "<td>" + percentages(row.pickRate) + "</td>";
    tableHTML += "<td>" + row.wins + "-" + row.losses + "</td>";
    tableHTML += "</tr>";
  }

  tableHTML += "</table>";

  elements.innerHTML = tableHTML;
}

async function add_notes() {
  const selects = document.getElementById("hero_select");
  const notes = document.getElementById("note");

  const heroId = Number(selects.value);
  const heroName = selects.options[selects.selectedIndex].text;

  await save_notes(heroId, heroName, notes.value);

  notes.value = "";

  await display_notes();
}

async function display_notes() {
  const notes = await load_notes();
  const lists = document.getElementById("note_list");

  lists.innerHTML = "";

  for (let i = 0; i < notes.length; i++) {
    const items = document.createElement("li");

    items.textContent = notes[i].hero_name;

    if (notes[i].note) {
      items.textContent = items.textContent + " - " + notes[i].note;
    }

    lists.appendChild(items);
  }
}

async function display_heroes() {
  const data = await load_heroes();

  const rows = build_rows(data.heroes, data.stats, "hero_id");

  let slidesHTML = "";

  for (let i = 0; i < 8 && i < rows.length; i++) {
    const hero = rows[i];

    slidesHTML += "<li class='splide__slide slide'>";
    slidesHTML += "<img src='" + get_image(hero) + "' alt=''>";
    slidesHTML += "<br>" + hero.name;
    slidesHTML += "<br>" + percentages(hero.winRate) + " win rate";
    slidesHTML += "</li>";
  }

  document.getElementById("slides").innerHTML = slidesHTML;

  const sliders = new Splide(".splide", {
    perPage: 4,
    gap: 20
  });

  sliders.mount();

  const rates = [];
  const names = [];

  for (let i = 0; i < 10 && i < rows.length; i++) {
    rates.push(Math.round(rows[i].winRate * 1000) / 10);
    names.push(rows[i].name);
  }

  new Chart(document.getElementById("win_chart"), {
    type: "bar",
    data: {
      labels: names,
      datasets: [
        {
          label: "Win rate (%)",
          data: rates
        }
      ]
    }
  });

  const selects = document.getElementById("hero_select");

  for (let i = 0; i < rows.length; i++) {
    const options = document.createElement("option");
    options.value = rows[i].id;
    options.textContent = rows[i].name;
    selects.appendChild(options);
  }

  build_tables(document.getElementById("hero_out"), rows);
}


document.getElementById("note_form").addEventListener("submit", function(event) {
  event.preventDefault();
  add_notes();
});

display_heroes();
display_notes();