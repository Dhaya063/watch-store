// The Cart page: lists the watches, changes quantities and shows the total. Load after products.js, cart.js and script.js.
document.addEventListener('DOMContentLoaded', function() {
    const cartItems = document.getElementById('cartItems');

    function createButton(label, ariaLabel, action, id, className) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-label', ariaLabel);
        button.dataset.action = action;
        button.dataset.id = id;
        button.className = className;
        return button;
    }

    function createCartRow(line) {
        const product = line.product;

        const row = document.createElement('div');
        row.className = 'bg-white p-4 rounded-lg shadow-md flex flex-wrap items-center gap-4';

        const image = createPhoto(product.images[0], 96);
        image.alt = '';
        image.className = 'w-24 h-24 object-contain rounded-md';

        const info = document.createElement('div');
        info.className = 'flex-1';

        const name = document.createElement('h2');
        name.className = 'text-lg font-semibold';
        const nameLink = document.createElement('a');
        nameLink.href = `product-detail.html?id=${product.id}`;
        nameLink.className = 'hover:underline';
        nameLink.textContent = product.name;
        name.appendChild(nameLink);

        const price = document.createElement('p');
        price.className = 'text-gray-700';
        price.textContent = `${formatPrice(product.price)} each`;

        const controls = document.createElement('div');
        controls.className = 'flex flex-wrap items-center gap-3 mt-2';

        const stepper = document.createElement('div');
        stepper.className = 'flex items-center border border-gray-300 rounded';
        const stepClass = 'w-10 h-10 font-bold hover:bg-gray-100';
        const decrease = createButton('\u2212', `Decrease ${product.name} quantity`, 'decrease', product.id, stepClass);
        const increase = createButton('+', `Increase ${product.name} quantity`, 'increase', product.id, stepClass);
        decrease.disabled = line.quantity <= 1;
        increase.disabled = line.quantity >= MAX_QUANTITY;
        [decrease, increase].forEach(function (button) {
            if (button.disabled) {
                button.classList.add('opacity-50', 'cursor-not-allowed');
            }
        });
        const quantity = document.createElement('span');
        quantity.className = 'w-8 text-center';
        quantity.textContent = line.quantity;
        stepper.append(decrease, quantity, increase);

        const remove = createButton('Remove', `Remove ${product.name} from cart`, 'remove', product.id,
            'bg-red-600 text-white py-1 px-3 rounded hover:bg-red-500');
        controls.append(stepper, remove);

        const total = document.createElement('p');
        total.className = 'text-lg font-semibold mt-2';
        total.textContent = formatPrice(line.total);

        info.append(name, price, controls, total);
        row.append(image, info);
        return row;
    }

    function renderCart() {
        const lines = getCartLines(readCart());
        const focused = cartItems.contains(document.activeElement) ? document.activeElement.dataset : null;

        document.getElementById('cartEmpty').classList.toggle('hidden', lines.length > 0);
        document.getElementById('cartContent').classList.toggle('hidden', lines.length === 0);
        cartItems.replaceChildren(...lines.map(createCartRow));

        const subtotal = formatPrice(getSubtotal(lines));
        document.getElementById('cartSubtotal').textContent = subtotal;
        document.getElementById('cartTotal').textContent = subtotal; // No shipping or tax

        // Rows are rebuilt, so put keyboard focus back where it was.
        if (focused) {
            const buttons = [...cartItems.querySelectorAll('button:not(:disabled)')].filter(button => button.dataset.id === focused.id);
            const target = buttons.find(button => button.dataset.action === focused.action) || buttons[0];
            (target || document.getElementById('cartHeading')).focus();
        }
    }

    cartItems.addEventListener('click', function(event) {
        const button = event.target.closest('button');
        if (!button) {
            return;
        }
        const { action, id } = button.dataset;
        const saved = action === 'remove'
            ? removeFromCart(id)
            : changeCartQuantity(id, action === 'increase' ? 1 : -1);
        if (!saved) {
            showCartMessage(CART_SAVE_ERROR);
        }
    });

    document.addEventListener('cartchange', renderCart);
    renderCart();
});
