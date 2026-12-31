// Demo checkout: order summary, delivery form and confirmation. Load after products.js and cart.js.
// checkout.html?id=movado is Buy Now for one watch; without an ID, the whole cart is checked out.
const isBuyNow = new URLSearchParams(window.location.search).has('id');
const checkoutContent = document.getElementById('checkoutContent');
const checkoutForm = document.getElementById('checkoutForm');
const placeOrder = document.getElementById('placeOrder');
let orderPlaced = false;

function getOrderLines() {
    if (isBuyNow) {
        const product = getProductFromUrl();
        return product ? getCartLines([{ id: product.id, quantity: 1 }]) : [];
    }
    return getCartLines(readCart());
}

function createOrderRow(line) {
    const row = document.createElement('div');
    row.className = 'flex items-center space-x-4';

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
    const count = getOrderLines().length;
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

function renderOrder() {
    if (orderPlaced) {
        return; // Keep the completed order on screen after the cart is emptied
    }
    const lines = getOrderLines();
    const isEmpty = lines.length === 0;
    document.getElementById('checkoutEmpty').classList.toggle('hidden', !isEmpty);
    document.getElementById('demoNotice').classList.toggle('hidden', isEmpty);
    checkoutContent.classList.toggle('hidden', isEmpty);
    checkoutContent.classList.toggle('flex', !isEmpty);

    document.getElementById('checkoutItems').replaceChildren(...lines.map(createOrderRow));
    document.getElementById('checkoutCount').textContent = formatItemCount(lines);
    document.getElementById('checkoutSubtotal').textContent = formatPrice(getSubtotal(lines));
    showTotals(lines);
    foldOrder();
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
    field.addEventListener('blur', function (event) {
        if (getValue(field) && event.relatedTarget !== placeOrder) {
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

checkoutForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const invalidFields = fields.filter(field => !validateField(field));
    if (invalidFields.length > 0) {
        invalidFields[0].focus();
        return;
    }

    renderOrder(); // Use the latest cart in case another tab changed it
    if (getOrderLines().length === 0) {
        return;
    }

    orderPlaced = true;
    if (!isBuyNow) {
        clearCart();
    }
    checkoutForm.reset();
    checkoutForm.classList.add('hidden');
    const successMessage = document.getElementById('orderSuccessMessage');
    successMessage.classList.remove('hidden');
    successMessage.focus();
});

document.getElementById('editCart').classList.toggle('hidden', isBuyNow);
document.getElementById('buyNowNote').classList.toggle('hidden', !isBuyNow);
isWideScreen.addEventListener('change', foldOrder);
document.addEventListener('cartchange', renderOrder);
renderOrder();
