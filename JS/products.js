// Product catalogue: the single source of product information for every page.
// `price` is in whole rupees. Use formatPrice() to display it.
// `seoTitle` and `seoDescription` are for search engines. They are not shown on the page.
// A new watch also needs a line in sitemap.xml.
// `images` lists the original photos and their sizes in pixels. Use createPhoto() to display one.
const PRODUCTS = [
    {
        id: "movado",
        name: "Movado",
        detail: "Men | Bold",
        price: 74625,
        description: "The Movado Bold Fusion Chronograph is a 44mm timepiece that combines sophistication with functionality. Its rose gold-toned stainless steel case complements a black chronograph dial featuring rose gold accents and the Movado signature dot at 12 o'clock. Sunray dial chronograph subdials for elapsed time tracking, and a date window add to its functionality, making it a great choice for active individuals",
        seoTitle: "Movado Bold Fusion Men’s Watch",
        seoDescription: "Movado Bold Fusion Chronograph for men: 44mm rose gold-toned stainless steel case, black chronograph dial and date window.",
        images: [
            { src: "assets/products/product1/Movado.jpg", width: 240, height: 300 },
            { src: "assets/products/product1/watch-1.1.jpg", width: 700, height: 700 },
            { src: "assets/products/product1/watch-1.2.jpg", width: 700, height: 700 },
            { src: "assets/products/product1/watch-1.3.jpg", width: 700, height: 700 },
        ],
    },
    {
        id: "g-shock",
        name: "G-Shock",
        detail: "Men | G-Shock",
        price: 15495,
        keywords: "Casio", // Extra words for search, not shown on the page
        description: "Discover rugged durability and sleek style with the Casio G-Shock Men Analog-Digital watch. It is designed for formal and casual settings and features a robust resin case and mineral glass for enhanced durability. With 200m water resistance and reliable quartz movement, it's built to withstand various environments. The green dial offers a modern analog-digital display, complemented by a comfortable dark green resin strap. Complete with unique features like an alarm, this timepiece ensures functionality and fashion-forward appeal for the modern man",
        seoTitle: "Casio G-Shock Men’s Watch",
        seoDescription: "Casio G-Shock analog-digital watch for men, with a green dial, dark green resin strap and 200m water resistance.",
        images: [
            { src: "assets/products/product2/Watch-2.jpg", width: 700, height: 700 },
            { src: "assets/products/product2/Watch-2.1.jpg", width: 700, height: 700 },
            { src: "assets/products/product2/Watch-2.2.jpg", width: 700, height: 700 },
            { src: "assets/products/product2/Watch-2.3.jpg", width: 700, height: 700 },
        ],
    },
    {
        id: "coach",
        name: "Coach",
        detail: "Women | Cadie",
        price: 22995,
        description: "Add a touch of elegance to your party ensemble with the Coach Cadie collection's sophisticated women's watch. Featuring a distinctive green dial with rose gold-tone accents, this 18mm rectangular timepiece is designed to make a statement. The case and rose gold bracelet offer a chic and modern look. With mineral glass crystal and water resistance up to 30 meters, this watch ensures style and durability. The reliable 2-hand quartz movement guarantees precise timekeeping, making it the perfect accessory for any party occasion",
        seoTitle: "Coach Cadie Women’s Watch",
        seoDescription: "Coach Cadie watch for women: 18mm rectangular case, green dial with rose gold-tone accents, and a rose gold bracelet.",
        images: [
            { src: "assets/products/product3/Watch-3.jpg", width: 700, height: 700 },
            { src: "assets/products/product3/Watch-3.1.jpg", width: 700, height: 700 },
            { src: "assets/products/product3/Watch-3.2.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product3/Watch-3.3.jpg", width: 1000, height: 1000 },
        ],
    },
    {
        id: "cerruti",
        name: "Cerruti",
        detail: "Men | FW23",
        price: 30000,
        description: "Cerruti 1881 is a brand of the fashion house Cerruti founded in 1967 in Paris by the Italian stylist and fashion producer Nino Cerruti. Cerruti 1881 watches operated by a 3 Hands and plus date, Chronograph, Multi Function movement showcasing a fusion of style and functionality, will add a regal charm to your look. This watch is especially designed with a luxurious, complex snailed counters to keep you ahead of time. This versatile accessory is finished with a luxurious and exotic style. Cerruti 1881 watch offers priceless looks and class when you wore on your wrist. This watch offers true craftsmanship.",
        seoTitle: "Cerruti 1881 Men’s Watch",
        seoDescription: "Cerruti 1881 watch for men from the FW23 range, with snailed counters. See the photos, price and full description.",
        images: [
            { src: "assets/products/product4/Watch-4.jpg", width: 700, height: 700 },
            { src: "assets/products/product4/Watch-4.1.jpg", width: 700, height: 700 },
            { src: "assets/products/product4/Watch-4.3.jpg", width: 700, height: 700 },
            { src: "assets/products/product4/Watch-4.4.jpg", width: 700, height: 700 },
        ],
    },
    {
        id: "balmain",
        name: "Balmain",
        detail: "Women | Lady",
        price: 42700,
        description: "A must-have timepiece for all watch aficionados, this women's analog watch from Balmain will be a perfect pick. Its two-tone silver and rose gold bracelet enhances the look of the watch. Housed in a case, the brown round dial is protected by a sapphire glass. It showcases plain 3-hand, and a crown for time adjustment.",
        seoTitle: "Balmain Lady Women’s Watch",
        seoDescription: "Balmain Lady analog watch for women: brown round dial, sapphire glass, and a two-tone silver and rose gold bracelet.",
        images: [
            { src: "assets/products/product5/Watch-5.jpg", width: 700, height: 700 },
            { src: "assets/products/product5/Watch-5.1.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product5/Watch-5.2.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product5/Watch-5.4.jpg", width: 1000, height: 1000 },
        ],
    },
    {
        id: "milus",
        name: "Milus",
        detail: "Unisex | Snow Star",
        price: 187100,
        description: "The Milus Snow Star is a unisex analog watch with a green dial and a silver-tone case and bracelet. It has three hands and a date window at 3 o'clock.",
        seoTitle: "Milus Snow Star Unisex Watch",
        seoDescription: "Milus Snow Star unisex analog watch with a green dial, silver-tone case and bracelet, and a date window at 3 o’clock.",
        images: [
            { src: "assets/products/product6/Watch-6.jpg", width: 700, height: 700 },
            { src: "assets/products/product6/Watch-6.1.jpg", width: 700, height: 700 },
            { src: "assets/products/product6/Watch-6.2.jpg", width: 700, height: 700 },
            { src: "assets/products/product6/Watch-6.3.jpg", width: 1000, height: 1000 },
        ],
    },
    {
        id: "michael-kors",
        name: "Michael Kors",
        detail: "Women | Lauryn",
        price: 26995,
        description: "Michael Kors gift set includes silver tone brass stud earrings, silver tone brass pendant necklace and a 33mm Lauryn watch featuring a white sunray dial, three hand movement and stainless steel bracelet.",
        seoTitle: "Michael Kors Lauryn Women’s Gift Set",
        seoDescription: "Michael Kors gift set for women: 33mm Lauryn watch with a white sunray dial, plus stud earrings and a pendant necklace.",
        images: [
            { src: "assets/products/product7/Watch-7.jpg", width: 700, height: 700 },
            { src: "assets/products/product7/Watch-7.1.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product7/Watch-7.2.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product7/Watch-7.3.jpg", width: 1000, height: 1000 },
        ],
    },
    {
        id: "u-boat",
        name: "U Boat",
        detail: "Men | Sommerso",
        price: 363000,
        description: "The round case is 46 mm wide as well as 17 mm high and adorns, of course, depending on individual taste, almost every wrist. From the case, the rotating, left sided bezel stands out discreetly, as well as the screw down crown. The caseback of the watch is a stainless steel caseback, screwed, which is the final touch for an appealing design.",
        seoTitle: "U Boat Sommerso Men’s Watch",
        seoDescription: "U Boat Sommerso watch for men: 46mm round case, rotating bezel, screw-down crown and screwed stainless steel caseback.",
        images: [
            { src: "assets/products/product8/Watch-8.jpg", width: 540, height: 720 },
            { src: "assets/products/product8/Watch-8.1.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product8/Watch-8.2.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product8/Watch-8.3.jpg", width: 1000, height: 1000 },
        ],
    },
    {
        id: "tommy-hilfiger",
        name: "Tommy Hilfiger",
        detail: "Women | Natalie",
        price: 13500,
        description: "A women's analog watch from Tommy Hilfiger with a grey sunray dial, rose gold-tone hands, a stone-set bezel and a grey metal bracelet.",
        seoTitle: "Tommy Hilfiger Natalie Women’s Watch",
        seoDescription: "Tommy Hilfiger Natalie watch for women: grey sunray dial, rose gold-tone hands, stone-set bezel and grey metal bracelet.",
        images: [
            { src: "assets/products/product9/Watch-9.jpg", width: 540, height: 720 },
            { src: "assets/products/product9/Watch-9.1.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product9/Watch-9.2.jpg", width: 1000, height: 1000 },
            { src: "assets/products/product9/Watch-9.3.jpg", width: 1000, height: 1000 },
        ],
    },
];

function findProduct(id) {
    return PRODUCTS.find(product => product.id === id) || null;
}

// Reads the product named in the page address, e.g. product-detail.html?id=movado
function getProductFromUrl() {
    return findProduct(new URLSearchParams(window.location.search).get('id'));
}

// Formats whole rupees with Indian digit grouping, e.g. 187100 -> ₹1,87,100
function formatPrice(amount) {
    return '₹' + amount.toLocaleString('en-IN');
}

// Smaller copies of each photo. The full-size copy is made as well.
const PHOTO_WIDTHS = [200, 600];

// Lists the WebP copies of a photo, smallest first. They are made by scripts/build-images.js.
// e.g. assets/products/product2/Watch-2.jpg -> assets/webp/product2/Watch-2-200.webp
function getPhotoCopies(photo) {
    const name = photo.src.replace('assets/products/', 'assets/webp/').replace(/\.\w+$/, '');
    return [...PHOTO_WIDTHS.filter(width => width < photo.width), photo.width]
        .map(width => ({ width: width, src: `${name}-${width}.webp` }));
}

// Creates an image that downloads the smallest copy that is sharp on this screen.
// `boxHeight` is the height of the space it is shown in. `loading` is "first" for the main photo
// of a page, "lazy" for photos further down, or empty.
function createPhoto(photo, boxHeight, loading = '') {
    const copies = getPhotoCopies(photo);
    const image = document.createElement('img');
    // These must be set before the address, which starts the download.
    if (loading === 'lazy') {
        image.loading = 'lazy';
    } else if (loading === 'first') {
        image.setAttribute('fetchpriority', 'high');
    }
    image.width = photo.width;
    image.height = photo.height;
    image.sizes = `${Math.round(boxHeight * photo.width / photo.height)}px`;
    image.srcset = copies.map(copy => `${copy.src} ${copy.width}w`).join(', ');
    image.src = copies[copies.length - 1].src;
    return image;
}

// The category is the first part of `detail`, e.g. "Men | Bold" -> "men"
function getCategory(product) {
    return product.detail.split('|')[0].trim().toLowerCase();
}

// Unisex watches are also listed under men and women.
function isInCategory(product, category) {
    return [category, 'unisex'].includes(getCategory(product));
}

// Lower case, without accents, apostrophes or punctuation, e.g. "Men's G-Shock" -> "mens g shock"
function normalizeText(text) {
    return text.toLowerCase().normalize('NFKD')
        .replace(/[\u0300-\u036f'\u2019]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

// Every word typed must start a word in the product's text, so "men" does not match "women".
function matchesSearch(product, search) {
    const query = normalizeText(search);
    if (!query) {
        return !search.trim(); // Nothing typed matches everything; only symbols matches nothing
    }
    const words = normalizeText([product.name, product.detail, `${getCategory(product)}s watches`, product.description].join(' ')).split(' ');
    const isWordMatch = query.split(' ').every(term => words.some(word => word.startsWith(term)));
    // Names can also be typed without their spaces or hyphens, e.g. "gshock"
    const compactName = normalizeText(product.name).replace(/ /g, '');
    return isWordMatch || compactName.startsWith(query.replace(/ /g, ''));
}

// Everyday words for the two main categories.
const CATEGORY_WORDS = {
    man: 'men', male: 'men', gents: 'men',
    woman: 'women', female: 'women', ladies: 'women',
};

function useCategoryWords(search) {
    return search.split(/\s+/).map(word => CATEGORY_WORDS[normalizeText(word)] || word).join(' ');
}

// Counts the typing mistakes between two words: a missing, extra, wrong or swapped letter is one each.
function countTypos(a, b) {
    const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i++) {
        rows[i] = [i];
        for (let j = 1; j <= b.length; j++) {
            const change = a[i - 1] === b[j - 1] ? 0 : 1;
            rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + change);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
            }
        }
    }
    return rows[a.length][b.length];
}

// Words of 4 to 6 letters may have one mistake and longer words two. Shorter words must be exact.
function isSimilarWord(typed, word) {
    const length = Math.min(typed.length, word.length);
    const allowed = length < 4 ? 0 : length < 7 ? 1 : 2;
    return word.startsWith(typed) || countTypos(typed, word) <= allowed;
}

// Compares names, collections and categories only. Descriptions would add unrelated watches.
function isSimilarProduct(product, search) {
    const query = normalizeText(search);
    if (!query) {
        return false;
    }
    const collection = product.detail.split('|')[1];
    const words = normalizeText([product.name, product.detail, `${getCategory(product)}s watches`, product.keywords || ''].join(' ')).split(' ');
    const joinedNames = [product.name, collection].map(name => normalizeText(name).replace(/ /g, '')); // e.g. "snowstar"
    return query.split(' ').every(term => words.some(word => isSimilarWord(term, word)))
        || joinedNames.some(name => isSimilarWord(query.replace(/ /g, ''), name));
}

function hasExactMatch(search) {
    return PRODUCTS.some(product => matchesSearch(product, useCategoryWords(search)));
}

// Keys match the option values of the price menu in products.html.
const PRICE_RANGES = {
    'under-25000': price => price < 25000,
    '25000-50000': price => price >= 25000 && price <= 50000,
    'over-50000': price => price > 50000,
};

// Keys match the option values of the sort menu in products.html.
const SORT_ORDERS = {
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    'name': (a, b) => a.name.localeCompare(b.name),
};

// Empty choices are ignored. Without a sort choice, products stay in catalogue order.
// Similar names are used only when nothing in the catalogue matches the search exactly.
function findProducts({ search = '', category = '', price = '', sort = '' }) {
    const words = useCategoryWords(search);
    const isMatch = hasExactMatch(search) ? matchesSearch : isSimilarProduct;
    const products = PRODUCTS.filter(function (product) {
        return isMatch(product, words)
            && (!category || isInCategory(product, category))
            && (!price || PRICE_RANGES[price](product.price));
    });
    return sort ? products.sort(SORT_ORDERS[sort]) : products;
}

// Other watches for the same wearer, closest in price first.
function getRelatedProducts(product, count) {
    const priceGap = other => Math.abs(other.price - product.price);
    return PRODUCTS
        .filter(other => other !== product && (isInCategory(other, getCategory(product)) || getCategory(product) === 'unisex'))
        .sort((a, b) => priceGap(a) - priceGap(b))
        .slice(0, count);
}
