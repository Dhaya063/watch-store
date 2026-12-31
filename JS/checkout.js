// Demo checkout: order summary, delivery form and confirmation. Load after products.js and cart.js.
// checkout.html?id=movado is Buy Now for one watch; without an ID, the whole cart is checked out.
const isBuyNow = new URLSearchParams(window.location.search).has('id');
const checkoutContent = document.getElementById('checkoutContent');
const checkoutForm = document.getElementById('checkoutForm');
const placeOrder = document.getElementById('placeOrder');
let orderPlaced = false;
let shownOrder = null; // The order on screen, to notice when the cart changes elsewhere

function getOrderItems() {
    if (isBuyNow) {
        const product = getProductFromUrl();
        return product ? [{ id: product.id, quantity: 1 }] : [];
    }
    return readCart();
}

function createOrderRow(line) {
    const row = document.createElement('div');
    row.className = 'flex flex-wrap items-center gap-4';

    const image = document.createElement('img');
    image.src = line.product.images[0];
    image.alt = '';
    image.className = 'w-24 h-24 object-contain rounded-md';

    const info = document.createElement('div');
    info.className = 'flex-1';
    const name = document.createElement('h3');
    name.className = 'text-xl font-semibold';
    name.textContent = line.product.name;
    const detail = document.createElement('p');
    detail.textContent = line.product.detail;
    const quantity = document.createElement('p');
    quantity.className = 'text-gray-700';
    quantity.textContent = `${line.quantity} × ${formatPrice(line.product.price)}`;
    const total = document.createElement('p');
    total.className = 'font-semibold';
    total.textContent = formatPrice(line.total);
    info.append(name, detail, quantity, total);

    row.append(image, info);
    return row;
}

// Orders of three or more watches fold on phones and tablets, where the form sits below the summary.
const isWideScreen = window.matchMedia('(min-width: 1024px)');

function foldOrder() {
    const count = getOrderItems().length;
    const label = document.getElementById('orderFoldLabel');
    const canFold = count > 2 && !isWideScreen.matches;
    label.textContent = `Show all ${count} watches`;
    if (canFold === label.classList.contains('hidden')) { // Changed, so don't close a list the shopper opened
        label.classList.toggle('hidden', !canFold);
        document.getElementById('orderFold').open = !canFold;
    }
}

function showTotals(lines) {
    document.querySelectorAll('[data-order-total]').forEach(function (total) {
        total.textContent = formatPrice(getSubtotal(lines)); // No shipping or tax
    });
}

// Error shown above the order button and announced by screen readers. Empty text clears it.
function showOrderMessage(text) {
    const message = document.createElement('p');
    message.className = 'p-3 bg-red-100 border border-red-700 text-red-700 rounded-lg';
    message.textContent = text;
    document.getElementById('orderMessage').replaceChildren(...(text ? [message] : []));
}

// Returns true if the order differs from the one that was on screen.
function renderOrder() {
    if (orderPlaced) {
        return false; // Keep the confirmation on screen after the cart is emptied
    }
    const items = getOrderItems();
    const order = JSON.stringify(items);
    const hasChanged = shownOrder !== null && shownOrder !== order;
    shownOrder = order;

    const isEmpty = items.length === 0;
    const wasInForm = checkoutForm.contains(document.activeElement);
    document.getElementById('checkoutEmpty').classList.toggle('hidden', !isEmpty);
    document.getElementById('demoNotice').classList.toggle('hidden', isEmpty);
    checkoutContent.classList.toggle('hidden', isEmpty);
    checkoutContent.classList.toggle('flex', !isEmpty);
    if (isEmpty && wasInForm) {
        document.getElementById('emptyHeading').focus(); // The form has just been hidden
    }

    const lines = getCartLines(items);
    document.getElementById('checkoutItems').replaceChildren(...lines.map(createOrderRow));
    document.getElementById('checkoutCount').textContent = formatItemCount(items);
    document.getElementById('checkoutSubtotal').textContent = formatPrice(getSubtotal(lines));
    showTotals(lines);
    foldOrder();
    if (hasChanged) {
        showOrderMessage('Your cart has changed. Check the updated order before placing it.');
    }
    return hasChanged;
}

// Text fields need a letter from any language, so Hindi or Tamil names and "Flat 4/B, 2nd Cross" all pass.
function isText(value, min, max) {
    return value.length >= min && value.length <= max && /\p{L}/u.test(value);
}

function isPinCode(value) {
    return /^[1-9]\d{5}$/.test(value.replace(/[\s-]/g, ''));
}

// Keyed by field ID. The limits are loose on purpose, so real addresses are not refused.
const FIELD_RULES = {
    fullName: { isValid: value => isText(value, 2, 80), message: 'Enter your full name.', max: 80 },
    address: { isValid: value => isText(value, 5, 200), message: 'Enter your house number, street and area.', max: 200 },
    city: { isValid: value => isText(value, 2, 60), message: 'Enter your city.', max: 60 },
    state: { isValid: value => isText(value, 2, 60), message: 'Enter your state.', max: 60 },
    pinCode: { isValid: isPinCode, message: 'Enter a 6-digit PIN code, such as 560001.' },
};
const fields = Object.keys(FIELD_RULES).map(id => document.getElementById(id));

// Removes extra spaces but keeps the line breaks of a longer address.
function getValue(field) {
    return field.value.trim().replace(/[^\S\n]+/g, ' ');
}

// Shows or clears a field's error and returns whether the field is valid.
function validateField(field) {
    const rule = FIELD_RULES[field.id];
    const value = getValue(field);
    const isValid = rule.isValid(value);
    const message = value.length > rule.max ? `Use ${rule.max} characters or fewer.` : rule.message;
    document.getElementById(`${field.id}Error`).textContent = isValid ? '' : message;
    field.setAttribute('aria-invalid', !isValid);
    field.classList.toggle('border-red-700', !isValid);
    field.classList.toggle('border-gray-500', isValid);
    return isValid;
}

fields.forEach(function (field) {
    // Check on leaving a filled field. Submitting checks every field itself.
    field.addEventListener('blur', function () {
        if (getValue(field)) {
            validateField(field);
        }
    });
    // Once an error is showing, clear it as soon as the entry is corrected.
    field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') {
            validateField(field);
        }
    });
});

// Keep focus in the field while the button is pressed, so a new error can't move the button mid-click.
placeOrder.addEventListener('mousedown', event => event.preventDefault());

checkoutForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const invalidFields = fields.filter(field => !validateField(field));
    if (invalidFields.length > 0) {
        invalidFields[0].focus();
        return;
    }

    // Never place an order the shopper hasn't seen, such as one just changed in another tab.
    if (renderOrder() || getOrderItems().length === 0) {
        return;
    }

    const items = getOrderItems();
    orderPlaced = true;
    if (!isBuyNow && !clearCart()) {
        orderPlaced = false;
        showOrderMessage('Your demo order was not placed because your browser blocked updating the cart. Allow site storage and try again.');
        return;
    }
    placeOrder.disabled = true;

    // Remembered by this tab's history entry only, so Refresh and Back show the confirmation instead of a new form.
    // Only product IDs and quantities are kept, never the name or address.
    history.replaceState({ demoOrder: items }, '');

    const [name, address, city, state, pinCode] = fields.map(getValue);
    showConfirmation(items, `${name}\n${address}\n${city}, ${state} ${pinCode.replace(/[\s-]/g, '')}`);
    checkoutForm.reset();
    window.scrollTo(0, 0);
    document.getElementById('completeHeading').focus();
});

// `delivery` is empty when the page is shown again, because the name and address are not saved.
function showConfirmation(items, delivery) {
    const lines = getCartLines(items);
    document.title = 'Demo Order Complete | Minute Masters';
    document.getElementById('demoNotice').classList.add('hidden');
    checkoutContent.classList.add('hidden');
    checkoutContent.classList.remove('flex');
    document.getElementById('completeItems').replaceChildren(...lines.map(createOrderRow));
    showTotals(lines);
    showDelivery(delivery);
    document.getElementById('orderComplete').classList.remove('hidden');
}

function showDelivery(delivery) {
    document.getElementById('deliveryDetails').textContent = delivery;
    document.getElementById('deliveryNote').classList.toggle('hidden', delivery !== '');
}

// The browser can keep a copy of the page for the Back button, so remove the name and address on leaving.
window.addEventListener('pagehide', () => showDelivery(''));

document.getElementById('editCart').classList.toggle('hidden', isBuyNow);
document.getElementById('buyNowNote').classList.toggle('hidden', !isBuyNow);
if (isBuyNow) {
    document.getElementById('emptyHeading').textContent = 'Watch not found';
    document.getElementById('emptyText').textContent = "We couldn't find that watch. Please choose one from our collection.";
}
isWideScreen.addEventListener('change', foldOrder);
document.addEventListener('cartchange', renderOrder);

const completedItems = getValidItems(history.state && history.state.demoOrder);
if (completedItems.length > 0) {
    orderPlaced = true;
    showConfirmation(completedItems, '');
} else {
    renderOrder();
}
