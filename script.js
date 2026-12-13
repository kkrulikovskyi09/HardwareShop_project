
const cartBtn = document.getElementById('products-cart')
const cardsContainer = document.getElementById('cards-container');
const categoryFilter = document.getElementById('category-filter');
const sortProducts = document.getElementById('sort-products');
const searchProducts = document.getElementById('search-products');
const resultsCount = document.getElementById('results-count');
const emptyState = document.getElementById('empty-state');
const loadError = document.getElementById('load-error');
const cartCount = document.getElementById('cart-count');
const cartDialog = document.getElementById('cart-dialog');
const cartItemsList = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');

const categorySymbols = {
    'CPU':             '<img src="assets/icons/CPU.svg"          alt="cpu" height="48px"/>',
    'GPU':             '<img src="assets/icons/GPU.svg"          alt="cpu" height="48px"/>',
    'Motherboard':     '<img src="assets/icons/Motherboard.svg"  alt="cpu" height="48px"/>',
    'SSD':             '<img src="assets/icons/SSD.svg"          alt="cpu" height="48px"/>',
    'HDD':             '<img src="assets/icons/HDD.svg"          alt="cpu" height="48px"/>',
    'RAM':             '<img src="assets/icons/RAM.svg"          alt="cpu" height="48px"/>',
    'CPU Cooler':      '<img src="assets/icons/Fan.svg"          alt="cpu" height="48px"/>',
    'Liquid Cooler':   '<img src="assets/icons/Fan.svg"          alt="cpu" height="48px"/>',
    'Power Supply':    '<img src="assets/icons/Power supply.svg" alt="cpu" height="48px"/>',
    'PC Case':         '<img src="assets/icons/Case.svg"         alt="cpu" height="48px"/>',
    'Network Adapter': '⌁',
    'Sound Card':      '♫',
    'Capture Card':    '▣',
    'Power Cable':     'ϟ',
    'Thermal Paste':   '✳'
};

let products = [];
let cartItems = {};

function updateCartCount() {
    cartCount.textContent = Object.values(cartItems).reduce((total, quantity) => total + quantity, 0);
}

function renderCart() {
    cartItemsList.replaceChildren();
    let total = 0;

    Object.entries(cartItems).forEach(([title, quantity]) => {
        const product = products.find(item => item.title === title);
        if (!product) return;

        const lineTotal = Number(product.pricing) * quantity;
        total += lineTotal;

        const item = createElement('li', 'cart-item');
        const details = createElement('div', 'cart-item-details');
        details.append(
            createElement('strong', 'cart-item-title', product.title),
            createElement('span', 'cart-item-price', `$${Number(product.pricing).toFixed(2)} each`)
        );

        const controls = createElement('div', 'cart-item-controls');
        const minusButton = createElement('button', 'cart-quantity-button', '−');
        minusButton.type = 'button';
        minusButton.dataset.action = 'decrease';
        minusButton.dataset.productTitle = title;
        minusButton.setAttribute('aria-label', `Decrease ${title} quantity`);

        const quantityLabel = createElement('span', 'cart-item-quantity', String(quantity));

        const plusButton = createElement('button', 'cart-quantity-button', '+');
        plusButton.type = 'button';
        plusButton.dataset.action = 'increase';
        plusButton.dataset.productTitle = title;
        plusButton.disabled = quantity >= Number(product.stock);
        plusButton.setAttribute('aria-label', `Increase ${title} quantity`);

        controls.append(minusButton, quantityLabel, plusButton);
        item.append(details, controls, createElement('strong', 'cart-item-total', `$${lineTotal.toFixed(2)}`));
        cartItemsList.append(item);
    });

    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
    updateCartCount();
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function createProductCard(product) {
    const card = createElement('article', 'product-card');
    const visual = createElement('div', 'product-visual');
    const type = createElement('span', 'product-type', product.type);
    const symbol = createElement('span', 'product-symbol', "");
    symbol.setAttribute('aria-hidden', 'true');
    symbol.innerHTML = categorySymbols[product.type] || '▣';
    const stock = createElement('span', 'stock-badge', product.stock > 0 ? `${product.stock} in stock` : 'Out of stock');
    visual.append(type, symbol, stock);


    const details = createElement('div', 'product-details');
    const tags = createElement('div', 'product-tags');
    (product.tag || []).slice(0, 3).forEach(tag => tags.append(createElement('span', 'product-tag', tag)));
    const title = createElement('h3', 'product-title', product.title);
    const description = createElement('p', 'product-description', product.description);
    const buyRow = createElement('div', 'product-buy');
    const price = createElement('span', 'product-price', `$${Number(product.pricing).toFixed(2)}`);
    const addButton = createElement('button', 'add-button', product.stock > 0 ? 'Add to cart +' : 'Out of stock');
    addButton.type = 'button';
    addButton.disabled = product.stock <= 0;
    addButton.setAttribute('aria-label', `Add ${product.title} to cart`);
    card.settimeout = undefined;
    addButton.addEventListener('click', () => {
        const quantity = cartItems[product.title] || 0;
        if (quantity >= Number(product.stock)) {
            addButton.textContent = `Max stock reached (${product.stock})`;
            clearTimeout(card.settimeout);
            card.settimeout = window.setTimeout(() => {
                addButton.textContent = 'Add to cart +';
            }, 1000);
            return;
        };
        cartItems[product.title] = quantity + 1;
        updateCartCount();
        if (cartDialog.open) renderCart();
        addButton.textContent = `Added ✓ ${cartItems[title.textContent]}`;
        clearTimeout(card.settimeout);
        card.settimeout = window.setTimeout(() => {
            addButton.textContent = 'Add to cart +';
        }, 1000);
    });

    buyRow.append(price, addButton);
    details.append(tags, title, description, buyRow);
    card.append(visual, details);
    return card;
}

function renderProducts() {
    const query = searchProducts.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const sort = sortProducts.value;
    const visibleProducts = products
        .filter(product => (!category || product.type === category)
            && (!query || `${product.title} ${product.type} ${product.description} ${(product.tag || []).join(' ')}`.toLowerCase().includes(query)))
        .sort((a, b) => {
            if (sort === 'price-low') return a.pricing - b.pricing;
            if (sort === 'price-high') return b.pricing - a.pricing;
            if (sort === 'name') return a.title.localeCompare(b.title);
            if (sort === 'random') return Math.random() - 0.5;
            return 0;
        });

    cardsContainer.replaceChildren(...visibleProducts.map(createProductCard));
    resultsCount.textContent = `${visibleProducts.length} component${visibleProducts.length === 1 ? '' : 's'}`;
    emptyState.classList.toggle('d-none', visibleProducts.length !== 0);
}

async function loadProducts() {
    try {
        const response = await fetch('cards.json');
        if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}`);
        const data = await response.json();
        if (!data || !Array.isArray(data.cards)) throw new Error('Catalog data has an invalid format');
        products = data.cards.filter(product => product
            && typeof product.title === 'string'
            && typeof product.type === 'string'
            && Number.isFinite(Number(product.pricing))
            && Number.isFinite(Number(product.stock)));

        [...new Set(products.map(product => product.type))].sort().forEach(type => {
            const option = createElement('option', '', type);
            option.value = type;
            categoryFilter.append(option);
        });
        renderProducts();
    } catch (error) {
        console.error('Unable to load product catalog:', error);
        resultsCount.textContent = 'Catalog unavailable';
        loadError.classList.remove('d-none');
    }
}

function cart() {
    renderCart();
    if (!cartDialog.open) cartDialog.showModal();
}

cartBtn.addEventListener('click', cart);
cartItemsList.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const title = button.dataset.productTitle;
    const product = products.find(item => item.title === title);
    if (!product || !cartItems[title]) return;

    if (button.dataset.action === 'increase' && cartItems[title] < Number(product.stock)) {
        cartItems[title] += 1;
    } else if (button.dataset.action === 'decrease') {
        cartItems[title] -= 1;
        if (cartItems[title] === 0) delete cartItems[title];
    }

    renderCart();
});
document.getElementById('clear-cart').addEventListener('click', () => {
    cartItems = {};
    renderCart();
});
categoryFilter.addEventListener('change', renderProducts);
sortProducts.addEventListener('change', renderProducts);
searchProducts.addEventListener('input', renderProducts);

document.querySelectorAll('now-year').forEach(el => {el.textContent = new Date().getFullYear();});

loadProducts();