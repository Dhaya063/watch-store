// Shopping cart shared by every page. Load after products.js.
// Only product IDs and quantities are saved, so names and prices always come from the catalogue.
const CART_KEY = 'minuteMastersCart';
const MAX_QUANTITY = 10;

// Returns the saved cart as [{ id, quantity }].
function readCart() {
    try {
        return getValidItems(JSON.parse(localStorage.getItem(CART_KEY)));
    } catch (error) {
        return []; // Corrupted data, or storage is blocked
    }
}

// Drops anything in a saved list that isn't a valid { id, quantity } entry.
function getValidItems(saved) {
    if (!Array.isArray(saved)) {
        return [];
    }

    const items = [];
    saved.forEach(function (entry) {
        const isValid = entry && findProduct(entry.id) && Number.isInteger(entry.quantity) && entry.quantity > 0;
        if (isValid && !items.some(item => item.id === entry.id)) {
            items.push({ id: entry.id, quantity: Math.min(entry.quantity, MAX_QUANTITY) });
        }
    });
    return items;
}

// Returns false if the browser refused to save.
function saveCart(items) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (error) {
        return false;
    }
    notifyCartChange();
    return true;
}

// Pages that display the cart listen for "cartchange" on the document.
function notifyCartChange() {
    document.dispatchEvent(new CustomEvent('cartchange'));
}

// Returns "added", "limit" (already at the maximum) or "error" (could not be saved).
function addToCart(id) {
    const items = readCart();
    const item = items.find(item => item.id === id);
    if (item && item.quantity >= MAX_QUANTITY) {
        return 'limit';
    }
    if (item) {
        item.quantity++;
    } else {
        items.push({ id: id, quantity: 1 });
    }
    return saveCart(items) ? 'added' : 'error';
}

// Raises or lowers a quantity by `change`, staying between 1 and the maximum.
function changeCartQuantity(id, change) {
    const items = readCart();
    const item = items.find(item => item.id === id);
    if (!item) {
        notifyCartChange(); // Removed in another tab: refresh this one
        return true;
    }
    item.quantity = Math.min(Math.max(item.quantity + change, 1), MAX_QUANTITY);
    return saveCart(items);
}

function removeFromCart(id) {
    return saveCart(readCart().filter(item => item.id !== id));
}

function clearCart() {
    return saveCart([]);
}

// Adds the catalogue product and line total to each { id, quantity } entry.
function getCartLines(items) {
    return items.map(function (item) {
        const product = findProduct(item.id);
        return { product: product, quantity: item.quantity, total: product.price * item.quantity };
    });
}

function getSubtotal(lines) {
    return lines.reduce((sum, line) => sum + line.total, 0);
}

// Total units, so two of the same watch count as 2.
function countItems(items) {
    return items.reduce((sum, item) => sum + item.quantity, 0);
}

// e.g. "1 item" or "3 items"
function formatItemCount(items) {
    const count = countItems(items);
    return `${count} ${count === 1 ? 'item' : 'items'}`;
}

function updateCartCount() {
    const items = readCart();
    document.getElementById('cartCount').textContent = countItems(items);
    document.getElementById('cartLink').setAttribute('aria-label', `Cart, ${formatItemCount(items)}`);
}

// Short message at the bottom of the screen, also announced by screen readers.
const cartMessage = document.createElement('div');
cartMessage.setAttribute('role', 'status');
cartMessage.className = 'fixed bottom-4 inset-x-0 z-50 px-4 text-center pointer-events-none';
document.body.appendChild(cartMessage);
let cartMessageTimer;

function showCartMessage(text) {
    const bubble = document.createElement('span');
    bubble.className = 'inline-block bg-gray-800 text-white py-3 px-6 rounded-lg shadow-lg';
    bubble.textContent = text;
    cartMessage.replaceChildren(bubble);
    clearTimeout(cartMessageTimer);
    cartMessageTimer = setTimeout(() => cartMessage.replaceChildren(), 3000);
}

const CART_SAVE_ERROR = 'Your browser blocked saving the cart. Please allow site storage and try again.';

// Any button with data-add-to-cart="<product id>" adds that watch.
document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-add-to-cart]');
    if (!button) {
        return;
    }
    const product = findProduct(button.dataset.addToCart);
    if (!product) {
        return;
    }
    const messages = {
        added: `${product.name} added to your cart.`,
        limit: `You can have up to ${MAX_QUANTITY} of each watch in your cart.`,
        error: CART_SAVE_ERROR,
    };
    showCartMessage(messages[addToCart(product.id)]);
});

document.addEventListener('cartchange', updateCartCount);

// Another tab changed the cart (key is null when all storage was cleared).
window.addEventListener('storage', function (event) {
    if (event.key === CART_KEY || event.key === null) {
        notifyCartChange();
    }
});

// The Back button can restore an old copy of the page.
window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
        notifyCartChange();
    }
});

updateCartCount();
