// Shared behaviour for every page. Each part runs only if its elements are on the page.

// Mobile menu
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');

if (menuToggle && mobileMenu) {
    menuToggle.setAttribute('aria-label', 'Menu');
    menuToggle.setAttribute('aria-controls', 'mobileMenu');
    menuToggle.setAttribute('aria-expanded', 'false');

    const isMenuOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';

    // Reaches the bottom of the visible screen. CSS heights ignore the toolbar in Safari on iPhone.
    function fitMenu() {
        const top = menuToggle.closest('header').getBoundingClientRect().bottom;
        mobileMenu.style.minHeight = `${window.innerHeight - top}px`;
    }

    function setMenuOpen(isOpen) {
        mobileMenu.classList.toggle('hidden', !isOpen);
        const icon = menuToggle.querySelector('i');
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-times', isOpen);
        menuToggle.setAttribute('aria-expanded', isOpen);
        if (isOpen) {
            fitMenu();
        }
    }

    menuToggle.addEventListener('click', () => setMenuOpen(!isMenuOpen()));

    window.addEventListener('resize', function () {
        if (isMenuOpen()) {
            fitMenu();
        }
    });

    // The open menu covers the page, so close it when keyboard focus moves on.
    document.addEventListener('focusin', function (event) {
        if (isMenuOpen() && !mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && isMenuOpen()) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });
}

// Contact form. This is a demo, so nothing is sent.
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.querySelector('[type="submit"]').disabled = false; // Off until now, so the form can't be submitted without this script
    contactForm.addEventListener('submit', function (event) {
        event.preventDefault(); // Prevent actual form submission
        document.getElementById('contactMessage').textContent = 'Thanks for trying our demo form. Your message was not sent, because this store is a demonstration.';
        contactForm.reset();
    });
}

// Product cards. `loading` is passed on to createPhoto(). Use a `headingTag` one level below the heading above the cards.
function createProductCard(product, loading, headingTag = 'h3') {
    const detailUrl = `product-detail.html?id=${product.id}`;

    const card = document.createElement('div');
    card.className = 'bg-white p-6 rounded-lg shadow-lg product-card text-center cursor-pointer';

    const imageLink = document.createElement('a');
    imageLink.href = detailUrl;
    imageLink.className = 'product-link';

    const image = createPhoto(product.images[0], 256, loading);
    image.alt = product.name;
    image.className = 'w-full h-64 object-contain rounded-md mb-4 hover:transition duration-300 ease-in-out transform hover:scale-110';
    imageLink.appendChild(image);

    const name = document.createElement(headingTag);
    name.className = 'text-xl font-semibold mb-1';
    name.textContent = product.name;

    const detail = document.createElement('p');
    detail.className = 'text-gray-600 mb-2';
    detail.textContent = product.detail;

    const price = document.createElement('p');
    price.className = 'text-gray-700 mb-4';
    price.textContent = formatPrice(product.price);

    const detailLink = document.createElement('a');
    detailLink.href = detailUrl;
    detailLink.className = 'bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-500 transition duration-300 ease-in-out';
    detailLink.textContent = 'View Details';

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.dataset.addToCart = product.id; // Handled in cart.js
    addButton.className = 'bg-yellow-500 text-black py-2 px-4 rounded hover:bg-yellow-400 transition duration-300 ease-in-out';
    addButton.textContent = 'Add to Cart';
    addButton.setAttribute('aria-label', `Add to Cart: ${product.name}`); // Starts with the visible words, for voice control

    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap justify-center gap-2';
    actions.append(detailLink, addButton);

    card.append(imageLink, name, detail, price, actions);

    // The links and button work on their own; this makes the rest of the card clickable too.
    card.addEventListener('click', function (event) {
        if (!event.target.closest('a, button')) {
            window.location.href = detailUrl;
        }
    });

    return card;
}

// Fills every grid that has a data-products attribute, a comma-separated list of product IDs, in that order.
// Tailwind/main.css reserves the space for three cards. The Products page fills its own grid in listing.js.
// The first photo on the home page loads first. Photos that are off the screen wait until the visitor scrolls near them.
document.querySelectorAll('[data-products]').forEach(function (grid, gridIndex) {
    const products = grid.dataset.products.split(',').map(findProduct).filter(Boolean);
    grid.append(...products.map((product, index) => createProductCard(product, gridIndex + index === 0 ? 'first' : 'lazy')));
});

// The watch, cart and checkout pages hide the footer until their content is in place, so it doesn't jump.
document.addEventListener('DOMContentLoaded', () => document.body.removeAttribute('data-loading'));
