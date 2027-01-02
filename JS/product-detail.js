// One watch's page: its details, search information, photo gallery and related watches. Load after products.js, cart.js and script.js.
function addToHead(tagName, attributes) {
    document.head.append(Object.assign(document.createElement(tagName), attributes));
}

document.addEventListener('DOMContentLoaded', function() {
    const carousel = document.getElementById('carousel');
    const prevButton = document.getElementById('prevButton');
    const nextButton = document.getElementById('nextButton');
    const thumbnails = document.getElementById('thumbnails');
    let currentIndex = 0;

    // Go back to the filtered list if the shopper came from it.
    const listUrl = new URL('products.html', window.location.href).href;
    if (document.referrer.split('?')[0] === listUrl) {
        document.getElementById('backLink').href = document.referrer;
    }

    const product = getProductFromUrl();

    if (!product) {
        addToHead('meta', { name: 'robots', content: 'noindex' }); // Keep unknown addresses out of search results
        document.getElementById('productNotFound').classList.remove('hidden');
        return;
    }

    const productContent = document.getElementById('productContent');
    productContent.classList.remove('hidden');
    productContent.classList.add('flex');

    document.title = `${product.seoTitle} | Minute Masters Demo`;
    addToHead('meta', { name: 'description', content: `${product.seoDescription} Shown in a demonstration store, not for sale.` });
    addToHead('link', { rel: 'canonical', href: `https://dhaya063.github.io/watch-store/product-detail.html?id=${product.id}` });
    document.getElementById('productName').textContent = product.name;
    document.getElementById('productDetail').textContent = product.detail;
    document.getElementById('productPrice').textContent = formatPrice(product.price);
    document.getElementById('productDescription').textContent = product.description;
    document.getElementById('addToCart').dataset.addToCart = product.id;
    document.getElementById('buyNow').href = `checkout.html?id=${product.id}`;

    document.getElementById('relatedGrid').append(...getRelatedProducts(product, 3).map(related => createProductCard(related, 'lazy')));
    document.getElementById('relatedProducts').classList.remove('hidden');

    // Populate carousel and thumbnails with images
    product.images.forEach(function(photo, index) {
        const slide = createPhoto(photo, 384, index === 0 ? 'first' : 'lazy');
        slide.alt = `${product.name}, image ${index + 1} of ${product.images.length}`;
        slide.className = 'w-full flex-shrink-0 h-96 object-contain rounded-md';
        carousel.appendChild(slide);

        const thumbnail = document.createElement('button');
        thumbnail.type = 'button';
        thumbnail.setAttribute('aria-label', `Show image ${index + 1} of ${product.images.length}`);
        thumbnail.className = 'w-16 h-16 p-1 bg-white border-2 rounded-md';
        const picture = createPhoto(photo, 52);
        picture.alt = '';
        picture.className = 'w-full h-full object-contain';
        thumbnail.appendChild(picture);
        thumbnail.addEventListener('click', () => showImage(index));
        thumbnails.appendChild(thumbnail);
    });

    // Once the page has loaded, fetch the other photos so the arrows never show an empty space.
    window.addEventListener('load', function() {
        [...carousel.children].forEach(slide => slide.loading = 'eager');
    });

    function updateCarousel() {
        carousel.style.transform = `translateX(-${currentIndex * 100}%)`;
        prevButton.disabled = currentIndex === 0;
        nextButton.disabled = currentIndex === product.images.length - 1;
        [...carousel.children].forEach((slide, index) => slide.setAttribute('aria-hidden', index !== currentIndex));
        [...thumbnails.children].forEach(function(thumbnail, index) {
            const isCurrent = index === currentIndex;
            thumbnail.setAttribute('aria-current', isCurrent);
            thumbnail.classList.toggle('border-blue-600', isCurrent);
            thumbnail.classList.toggle('border-gray-300', !isCurrent);
        });
    }

    function showImage(index) {
        currentIndex = index;
        updateCarousel();
        document.getElementById('imageStatus').textContent = `Image ${index + 1} of ${product.images.length}`;
    }

    // A disabled button can't keep keyboard focus, so pass it to the other arrow.
    prevButton.addEventListener('click', function() {
        showImage(currentIndex - 1);
        if (prevButton.disabled) {
            nextButton.focus();
        }
    });

    nextButton.addEventListener('click', function() {
        showImage(currentIndex + 1);
        if (nextButton.disabled) {
            prevButton.focus();
        }
    });

    updateCarousel();
});
