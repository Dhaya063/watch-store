// Product catalogue: the single source of product information for every page.
// `price` is in whole rupees. Use formatPrice() to display it.
const PRODUCTS = [
    {
        id: "movado",
        name: "Movado",
        detail: "Men | Bold",
        price: 74625,
        description: "The Movado Bold Fusion Chronograph is a 44mm timepiece that combines sophistication with functionality. Its rose gold-toned stainless steel case complements a black chronograph dial featuring rose gold accents and the Movado signature dot at 12 o'clock. Sunray dial chronograph subdials for elapsed time tracking, and a date window add to its functionality, making it a great choice for active individuals",
        images: [
            "assets/products/product1/Movado.jpg",
            "assets/products/product1/watch-1.1.jpg",
            "assets/products/product1/watch-1.2.jpg",
            "assets/products/product1/watch-1.3.jpg",
        ],
    },
    {
        id: "g-shock",
        name: "G-Shock",
        detail: "Men | G-Shock",
        price: 15495,
        description: "Discover rugged durability and sleek style with the Casio G-Shock Men Analog-Digital watch. It is designed for formal and casual settings and features a robust resin case and mineral glass for enhanced durability. With 200m water resistance and reliable quartz movement, it's built to withstand various environments. The round dial in black with silver accents offers a modern analog-digital display, complemented by a comfortable resin bracelet in black and silver tones. Complete with unique features like an alarm, this timepiece ensures functionality and fashion-forward appeal for the modern man",
        images: [
            "assets/products/product2/Watch-2.jpg",
            "assets/products/product2/Watch-2.1.jpg",
            "assets/products/product2/Watch-2.2.jpg",
            "assets/products/product2/Watch-2.3.jpg",
        ],
    },
    {
        id: "coach",
        name: "Coach",
        detail: "Women | Cadie",
        price: 22995,
        description: "Add a touch of elegance to your party ensemble with the Coach Cadie collection's sophisticated women's watch. Featuring a distinctive green dial with white accents, this 18mm rectangular timepiece is designed to make a statement. The stainless steel case and rose gold bracelet, highlighted by white details, offer a chic and modern look. With mineral glass crystal and water resistance up to 30 meters, this watch ensures style and durability. The reliable 2-hand quartz movement guarantees precise timekeeping, making it the perfect accessory for any party occasion",
        images: [
            "assets/products/product3/Watch-3.jpg",
            "assets/products/product3/Watch-3.1.jpg",
            "assets/products/product3/Watch-3.2.jpg",
            "assets/products/product3/Watch-3.3.jpg",
        ],
    },
    {
        id: "cerruti",
        name: "Cerruti",
        detail: "Men | FW23",
        price: 30000,
        description: "Cerruti 1881 is a brand of the fashion house Cerruti founded in 1967 in Paris by the Italian stylist and fashion producer Nino Cerruti. Cerruti 1881 watches operated by a 3 Hands and plus date, Chronograph, Multi Function movement showcasing a fusion of style and functionality, will add a regal charm to your look. This watch is especially designed with a luxurious, complex snailed counters to keep you ahead of time. This versatile accessory is finished with a luxurious and exotic style. Cerruti 1881 watch offers priceless looks and class when you wore on your wrist. This watch offers true craftsmanship.",
        images: [
            "assets/products/product4/Watch-4.jpg",
            "assets/products/product4/Watch-4.1.jpg",
            "assets/products/product4/Watch-4.3.jpg",
            "assets/products/product4/Watch-4.4.jpg",
        ],
    },
    {
        id: "balmain",
        name: "Balmain",
        detail: "Women | Lady",
        price: 42700,
        description: "A must-have timepiece for all watch aficionados, this women's analog watch from Balmain will be a perfect pick. Its strap vaunts a silver hue that enhances the look of the watch. Housed in a case, the brown round dial is protected by a sapphire glass. It showcases plain 3-hand, and a crown for time adjustment.",
        images: [
            "assets/products/product5/Watch-5.jpg",
            "assets/products/product5/Watch-5.1.jpg",
            "assets/products/product5/Watch-5.2.jpg",
            "assets/products/product5/Watch-5.4.jpg",
        ],
    },
    {
        id: "milus",
        name: "Milus",
        detail: "Unisex | Snow Star",
        price: 187100,
        description: "A must-have timepiece for all watch aficionados, this women's analog watch from Balmain will be a perfect pick. Its strap vaunts a silver hue that enhances the look of the watch. Housed in a case, the brown round dial is protected by a sapphire glass. It showcases plain 3-hand, and a crown for time adjustment.",
        images: [
            "assets/products/product6/Watch-6.jpg",
            "assets/products/product6/Watch-6.1.jpg",
            "assets/products/product6/Watch-6.2.jpg",
            "assets/products/product6/Watch-6.3.jpg",
        ],
    },
    {
        id: "michael-kors",
        name: "Michael Kors",
        detail: "Women | Lauryn",
        price: 26995,
        description: "Michael Kors gift set includes silver tone brass stud earrings, silver tone brass pendant necklace and a 33mm Lauryn watch featuring a white sunray dial, three hand movement and stainless steel bracelet.",
        images: [
            "assets/products/product7/Watch-7.jpg",
            "assets/products/product7/Watch-7.1.jpg",
            "assets/products/product7/Watch-7.2.jpg",
            "assets/products/product7/Watch-7.3.jpg",
        ],
    },
    {
        id: "u-boat",
        name: "U Boat",
        detail: "Men | VIOL ROSE",
        price: 363000,
        description: "The round case is 46 mm wide as well as 17 mm high and adorns, of course, depending on individual taste, almost every wrist. From the case, the rotating, left sided bezel stands out discreetly, as well as the screw down crown. The caseback of the watch is a stainless steel caseback, screwed, which is the final touch for an appealing design.",
        images: [
            "assets/products/product8/Watch-8.jpg",
            "assets/products/product8/Watch-8.1.jpg",
            "assets/products/product8/Watch-8.2.jpg",
            "assets/products/product8/Watch-8.3.jpg",
        ],
    },
    {
        id: "tommy-hilfiger",
        name: "Tommy Hilfiger",
        detail: "Women | Natalie",
        price: 13500,
        description: "A chic wristwatch, a sporty watch or a trendy watch with an interchangeable strap At Brandfield you have a wide choice of the finest watch brands for your unique look. Go for a watch that suits you and enjoy it for years.",
        images: [
            "assets/products/product9/Watch-9.jpg",
            "assets/products/product9/Watch-9.1.jpg",
            "assets/products/product9/Watch-9.2.jpg",
            "assets/products/product9/Watch-9.3.jpg",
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
