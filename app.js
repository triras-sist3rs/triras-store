function buildArtwork(type, bgStart, bgEnd, accent, badgeText) {
  const safeBadge = String(badgeText).replace(/[<>&"]/g, '');
  let illustration = '';

  if (type === 'yomari') {
    illustration = `
      <ellipse cx="300" cy="265" rx="165" ry="26" fill="#2B1E1A" fill-opacity="0.14"/>
      <ellipse cx="300" cy="248" rx="145" ry="22" fill="#FFFFFF" fill-opacity="0.72"/>
      <path d="M185 232 C195 162, 265 135, 315 135 C375 135, 425 185, 415 234 C365 244, 235 244, 185 232 Z" fill="#FFFDF9" stroke="#D8C8B4" stroke-width="3"/>
      <path d="M235 162 C255 152, 285 150, 305 153" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 8"/>
      <circle cx="255" cy="198" r="14" fill="${accent}" fill-opacity="0.25"/>
      <circle cx="332" cy="192" r="18" fill="${accent}" fill-opacity="0.22"/>
    `;
  } else if (type === 'achar') {
    illustration = `
      <ellipse cx="300" cy="308" rx="115" ry="18" fill="#2B1E1A" fill-opacity="0.14"/>
      <rect x="218" y="132" width="164" height="168" rx="26" fill="#FFFFFF" fill-opacity="0.82" stroke="#D5C4B0" stroke-width="3"/>
      <rect x="228" y="168" width="144" height="122" rx="18" fill="${accent}" fill-opacity="0.78"/>
      <rect x="208" y="106" width="184" height="32" rx="10" fill="#9E3B24"/>
      <circle cx="268" cy="222" r="18" fill="#FFF7EC" fill-opacity="0.45"/>
      <circle cx="322" cy="204" r="13" fill="#FFF7EC" fill-opacity="0.5"/>
      <circle cx="312" cy="248" r="15" fill="#7A2B18" fill-opacity="0.35"/>
    `;
  } else {
    illustration = `
      <ellipse cx="300" cy="275" rx="145" ry="22" fill="#2B1E1A" fill-opacity="0.14"/>
      <path d="M180 210 C180 272, 232 292, 300 292 C368 292, 420 272, 420 210 Z" fill="${accent}"/>
      <ellipse cx="300" cy="210" rx="120" ry="24" fill="#B85D19"/>
      <circle cx="255" cy="208" r="11" fill="#D98A2B"/>
      <circle cx="305" cy="214" r="13" fill="#7A2B18"/>
      <circle cx="348" cy="206" r="10" fill="#E6A93A"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#bg)"/>
    ${illustration}
    <rect x="195" y="336" width="210" height="30" rx="15" fill="#2B1E1A" fill-opacity="0.72"/>
    <text x="300" y="356" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" letter-spacing="1.5" fill="#FAF6F0">${safeBadge}</text>
  </svg>`;

  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const PRODUCTS = [
  {
    id: 'YOM-01',
    category: 'Yomari',
    name: 'Chaku & Khuwa Yomari',
    unit: 'Set of 4 pcs',
    price: 320,
    image: buildArtwork('yomari', '#FBF2E6', '#EAD2B5', '#9E3B24', 'CHAKU & KHUWA'),
    desc: 'Steamed rice-flour dumplings filled with melted chaku, sesame, and khuwa.'
  },
  {
    id: 'YOM-02',
    category: 'Yomari',
    name: 'Khuwa Special Yomari',
    unit: 'Set of 4 pcs',
    price: 360,
    image: buildArtwork('yomari', '#FDF5EA', '#E9D8BE', '#D98A2B', 'KHUWA SPECIAL'),
    desc: 'Stuffed with slow-reduced creamy milk solids and subtle cardamom.'
  },
  {
    id: 'ACH-01',
    category: 'Achar',
    name: 'Buff Achar',
    unit: '400g Jar',
    price: 650,
    image: buildArtwork('achar', '#FBECE6', '#E5B7A6', '#9E3B24', 'BUFF ACHAR'),
    desc: 'Spiced buff cured with timur, roasted mustard seeds, and mustard oil.'
  },
  {
    id: 'ACH-02',
    category: 'Achar',
    name: 'Chicken Achar',
    unit: '400g Jar',
    price: 600,
    image: buildArtwork('achar', '#FCF0E6', '#E8C5A7', '#C2592B', 'CHICKEN ACHAR'),
    desc: 'Marinated chicken slow-cooked with traditional spices and tangy seasoning.'
  },
  {
    id: 'ACH-03',
    category: 'Achar',
    name: 'Dalley Ko Achar',
    unit: '350g Jar',
    price: 420,
    image: buildArtwork('achar', '#FDEAE6', '#E6A497', '#B8291E', 'DALLEY CHILLI'),
    desc: 'Red round chillies blended with garlic, ginger, and roasted spices.'
  },
  {
    id: 'ACH-04',
    category: 'Achar',
    name: 'Mixed Veg Achar',
    unit: '400g Jar',
    price: 380,
    image: buildArtwork('achar', '#F7F1E1', '#DCD1AE', '#8A7A2E', 'MIXED VEG'),
    desc: 'Seasonal vegetables pickled with cured spices and sesame paste.'
  },
  {
    id: 'ACH-05',
    category: 'Achar',
    name: 'Methi Achar',
    unit: '350g Jar',
    price: 360,
    image: buildArtwork('achar', '#FAF2E1', '#E2C996', '#B57B1C', 'METHI SPECIAL'),
    desc: 'Toasted fenugreek relish balanced with tangy notes and warm spices.'
  },
  {
    id: 'MAS-01',
    category: 'Masala',
    name: 'Newari Choila & Garam Masala',
    unit: '200g Pack',
    price: 280,
    image: buildArtwork('masala', '#F8ECE0', '#DFC09C', '#9E3B24', 'HOUSE MASALA'),
    desc: 'Small-batch roasted and ground whole spices for home cooking.'
  }
];

let cart = [];

function renderProducts(filter = 'all') {
  const grid = document.getElementById('productGrid');
  const filtered = filter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((item) => item.category === filter);

  grid.innerHTML = filtered.map((item) => `
    <article class="card">
      <div class="card-media">
        <span class="card-tag">${item.category}</span>
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
      </div>
      <div class="card-body">
        <h3 class="card-title">${item.name}</h3>
        <p class="card-desc">${item.desc}</p>
        <div class="card-footer">
          <div class="price">Rs. ${item.price} <span>/ ${item.unit}</span></div>
          <button class="btn btn-primary add-to-cart-btn" data-id="${item.id}" type="button">+ Add</button>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
}

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((c) => c.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter((c) => c.id !== productId);
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById('cartCount').textContent = String(count);
  document.getElementById('cartTotal').textContent = `Rs. ${total}`;

  const list = document.getElementById('cartItemsList');
  if (cart.length === 0) {
    list.innerHTML = '<p class="empty-msg">Your basket is empty.</p>';
    return;
  }

  list.innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong><br />
        <span class="cart-item-meta">Rs. ${item.price} × ${item.qty}</span>
      </div>
      <div class="cart-item-actions">
        <strong>Rs. ${item.price * item.qty}</strong>
        <button class="btn btn-outline btn-sm remove-item-btn" data-id="${item.id}" type="button">✕</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.remove-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
  });
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function bindEvents() {
  document.querySelectorAll('#categoryFilters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#categoryFilters .filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts(btn.dataset.category);
    });
  });

  document.getElementById('openCartBtn').addEventListener('click', () => openModal('cartDrawer'));
  document.getElementById('closeCartBtn').addEventListener('click', () => closeModal('cartDrawer'));
  document.getElementById('openLoginBtn').addEventListener('click', () => openModal('loginModal'));
  document.getElementById('closeLoginBtn').addEventListener('click', () => closeModal('loginModal'));

  ['cartDrawer', 'loginModal'].forEach((id) => {
    document.getElementById(id).addEventListener('click', (e) => {
      if (e.target.id === id) closeModal(id);
    });
  });

  document.getElementById('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Please add at least one item to your order.');
      return;
    }

    const orderPayload = {
      customerName: document.getElementById('custName').value.trim(),
      phone: document.getElementById('custPhone').value.trim(),
      address: document.getElementById('custAddress').value.trim(),
      items: cart,
      totalAmount: cart.reduce((sum, item) => sum + item.price * item.qty, 0)
    };

    console.log('Order payload ready for Apps Script POST:', orderPayload);
    alert(`Order captured for ${orderPayload.customerName} (Rs. ${orderPayload.totalAmount}).`);
    cart = [];
    e.target.reset();
    updateCartUI();
    closeModal('cartDrawer');
  });

  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Login form captured. Next step: validate against Google Apps Script endpoint.');
    e.target.reset();
    closeModal('loginModal');
  });
}

bindEvents();
renderProducts();
