
let allFoods = [];       
let activeCategory = 'All';
let searchTerm = '';


const searchInput = document.getElementById('searchInput');
const categoryFilters = document.getElementById('categoryFilters');
const cardGrid = document.getElementById('cardGrid');
const noResults = document.getElementById('noResults');
const detailOverlay = document.getElementById('detailOverlay');
const detailContent = document.getElementById('detailContent');
const closeDetailBtn = document.getElementById('closeDetail');


fetch('data.json')
  .then((res) => {
    if (!res.ok) throw new Error('Could not load data.json');
    return res.json();
  })
  .then((foods) => {
    allFoods = foods;
    renderCategoryFilters();
    renderCards();
  })
  .catch((err) => {
    cardGrid.innerHTML = `<p class="error">Failed to load food data: ${err.message}. Are you running this through a local server (not double-clicking the file)?</p>`;
  });


function renderCategoryFilters() {
  const categories = ['All', ...new Set(allFoods.map((f) => f.category))];

  categoryFilters.innerHTML = categories
    .map(
      (cat) =>
        `<button class="filter-btn${cat === activeCategory ? ' active' : ''}" data-category="${cat}">${cat}</button>`
    )
    .join('');

  categoryFilters.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderCategoryFilters();
      renderCards();
    });
  });
}


searchInput.addEventListener('input', (e) => {
  searchTerm = e.target.value.trim().toLowerCase();
  renderCards();
});

function getFilteredFoods() {
  return allFoods.filter((food) => {
    const matchesCategory = activeCategory === 'All' || food.category === activeCategory;
    const matchesSearch =
      !searchTerm ||
      food.name.toLowerCase().includes(searchTerm) ||
      food.brand.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
}


function renderCards() {
  const filtered = getFilteredFoods();

  noResults.classList.toggle('hidden', filtered.length > 0);
  cardGrid.innerHTML = filtered
    .map(
      (food) => `
      <article class="food-card" data-id="${food.id}">
       
        <h3>${food.name}</h3>
        <p class="card-brand">${food.brand}</p>
        <p class="card-calories">${food.calories} kcal <span>/ ${food.servingSize}</span></p>
      </article>
    `
    )
    .join('');

  cardGrid.querySelectorAll('.food-card').forEach((card) => {
    card.addEventListener('click', () => openDetail(card.dataset.id));
  });
}


function openDetail(id) {
  const food = allFoods.find((f) => f.id === id);
  if (!food) return;

  const alternatives = getHealthyAlternatives(food);

  detailContent.innerHTML = `
    <div class="detail-header">
      <div class="detail-emoji">${food.emoji}</div>
      <div>
        <h2>${food.name}</h2>
        <p class="card-brand">${food.brand} · ${food.category}</p>
      </div>
    </div>

    <table class="nutrition-table">
      <tbody>
        <tr><td>Serving size</td><td>${food.servingSize}</td></tr>
        <tr><td>Calories</td><td>${food.calories} kcal</td></tr>
        <tr><td>Protein</td><td>${food.protein} g</td></tr>
        <tr><td>Fat</td><td>${food.fat} g</td></tr>
        <tr><td>Carbohydrates</td><td>${food.carbs} g</td></tr>
      </tbody>
    </table>

    <div class="vitamins">
      <h4>Vitamins &amp; Minerals</h4>
      ${
        food.vitamins.length
          ? `<div class="tag-list">${food.vitamins.map((v) => `<span class="tag">${v}</span>`).join('')}</div>`
          : `<p class="muted">No significant vitamins/minerals for this item.</p>`
      }
    </div>

    <div class="alternatives">
      <h4>Healthier Alternatives</h4>
      ${
        alternatives.length
          ? `<div class="alt-list">${alternatives.map(renderAltCard).join('')}</div>`
          : `<p class="muted">This is already the lowest-calorie option in its category.</p>`
      }
    </div>
  `;

  detailContent.querySelectorAll('.alt-card').forEach((el) => {
    el.addEventListener('click', () => openDetail(el.dataset.id));
  });

  detailOverlay.classList.remove('hidden');
}

function renderAltCard(food) {
  return `
    <div class="alt-card" data-id="${food.id}">
      <span class="alt-emoji">${food.emoji}</span>
      <span class="alt-name">${food.name}</span>
      <span class="alt-cal">${food.calories} kcal</span>
    </div>
  `;
}


function getHealthyAlternatives(food) {
  return allFoods
    .filter((f) => f.category === food.category && f.id !== food.id && f.calories < food.calories)
    .sort((a, b) => a.calories - b.calories)
    .slice(0, 3);
}


closeDetailBtn.addEventListener('click', () => detailOverlay.classList.add('hidden'));
detailOverlay.addEventListener('click', (e) => {
  if (e.target === detailOverlay) detailOverlay.classList.add('hidden');
});
