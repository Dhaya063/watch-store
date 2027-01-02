// Search, filters and sorting on the Products page. Load after products.js and script.js.
// The choices are kept in the page address, e.g. products.html?category=women&sort=price-low
const searchInput = document.getElementById('search');
const priceMenu = document.getElementById('price');
const sortMenu = document.getElementById('sort');
const categoryButtons = [...document.querySelectorAll('[data-category]')];
const productCards = PRODUCTS.map(product => createProductCard(product, 'lazy', 'h2')); // Made once and reused, so photos don't flicker
let selectedCategory = '';

function selectCategory(category) {
    selectedCategory = category;
    categoryButtons.forEach(function (button) {
        const isSelected = button.dataset.category === category;
        button.setAttribute('aria-pressed', isSelected);
        button.classList.toggle('bg-blue-600', isSelected);
        button.classList.toggle('text-white', isSelected);
        button.classList.toggle('text-blue-600', !isSelected);
    });
}

// Values that aren't on the page are ignored, so an old or mistyped link still shows watches.
function readChoicesFromUrl() {
    const params = new URLSearchParams(window.location.search);
    searchInput.value = params.get('search') || '';
    [priceMenu, sortMenu].forEach(function (menu) {
        menu.value = params.get(menu.id) || '';
        if (menu.selectedIndex === -1) {
            menu.value = '';
        }
    });
    const category = params.get('category');
    selectCategory(categoryButtons.some(button => button.dataset.category === category) ? category : '');
}

function saveChoicesToUrl(choices) {
    const params = new URLSearchParams();
    Object.entries(choices).forEach(function ([name, value]) {
        if (value.trim()) {
            params.set(name, value.trim());
        }
    });
    const query = params.toString();
    try {
        history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
    } catch (error) {
        // Safari refuses very frequent updates. The list itself still works.
    }
}

function showProducts() {
    const choices = { search: searchInput.value, category: selectedCategory, price: priceMenu.value, sort: sortMenu.value };
    const products = findProducts(choices);
    document.getElementById('productGrid').replaceChildren(...products.map(product => productCards[PRODUCTS.indexOf(product)]));
    document.getElementById('noResults').classList.toggle('hidden', products.length > 0);
    const count = `Showing ${products.length} of ${PRODUCTS.length} watches`;
    const isSimilar = products.length > 0 && !hasExactMatch(choices.search);
    document.getElementById('resultCount').textContent = isSimilar ? `No exact match. Showing similar results. ${count}` : count;
    saveChoicesToUrl(choices);
}

searchInput.addEventListener('input', showProducts);
priceMenu.addEventListener('change', showProducts);
sortMenu.addEventListener('change', showProducts);

document.getElementById('categoryButtons').addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (button) {
        selectCategory(button.dataset.category);
        showProducts();
    }
});

// Results are already showing, so Enter only closes the phone keyboard.
document.getElementById('listingControls').addEventListener('submit', function (event) {
    event.preventDefault();
    searchInput.blur();
});

document.getElementById('clearFilters').addEventListener('click', function () {
    searchInput.value = '';
    priceMenu.value = '';
    selectCategory('');
    showProducts();
    searchInput.focus();
});

document.getElementById('listingControls').classList.remove('invisible');
readChoicesFromUrl();
showProducts();
