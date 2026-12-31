// Demo checkout: order summary, delivery form and confirmation. Load after products.js and cart.js.
// checkout.html?id=movado is Buy Now for one watch; without an ID, the whole cart is checked out.
const isBuyNow = new URLSearchParams(window.location.search).has('id');
const checkoutContent = document.getElementById('checkoutContent');
const checkoutForm = document.getElementById('checkoutForm');
const fullName = document.getElementById('full_name');
const address = document.getElementById('address');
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
    const subtotal = formatPrice(getSubtotal(lines));
    document.getElementById('checkoutSubtotal').textContent = subtotal;
    document.getElementById('checkoutTotal').textContent = subtotal; // No shipping or tax
}

// Shows or hides a field's error and returns whether the field is filled in.
function validateField(field, errorId) {
    const isValid = field.value.trim() !== '';
    document.getElementById(errorId).classList.toggle('hidden', isValid);
    return isValid;
}

fullName.addEventListener('input', () => validateField(fullName, 'nameError'));
address.addEventListener('input', () => validateField(address, 'addressError'));

checkoutForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const nameValid = validateField(fullName, 'nameError');
    const addressValid = validateField(address, 'addressError');
    if (!nameValid || !addressValid) {
        (nameValid ? address : fullName).focus();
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

document.addEventListener('cartchange', renderOrder);
renderOrder();
