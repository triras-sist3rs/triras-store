const IMG_YOMARI = 'https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcTPgqmRtPHRdiWe8_bA7Fq2ERrIxEKP9x_nOXs-m0pZitAw98-pfiwg6dfnwkyJpZ5uhy2fET7AIu5ieoA';
const IMG_ACHAR = 'https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRkkR0OGof72v9zUESaYfMOBA71u_1vnVqPjlpgY9KuBEfKPRDMCf4CI2Xf-fwNMNcFUIEr62ey1R_ANUw';
const IMG_MASALA = 'https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQpAx3pcKa8VXnJUvu65XH9sD060NsPY159gEwZXz4QURiDW3a9wJdfXtC-jmWWDeWVuxWZVrg7XqFJVZo';

const PRODUCTS = [
  {
    id: 'YOM-01',
    category: 'Yomari',
    name: 'Chaku & Khuwa Yomari',
    unit: 'Set of 4 pcs',
    price: 320,
    image: IMG_YOMARI,
    desc: 'Steamed rice-flour dumplings filled with melted chaku, sesame, and khuwa.'
  },
  {
    id: 'YOM-02',
    category: 'Yomari',
    name: 'Khuwa Special Yomari',
    unit: 'Set of 4 pcs',
    price: 360,
    image: IMG_YOMARI,
    desc: 'Stuffed with slow-reduced creamy milk solids and subtle cardamom.'
  },
  {
    id: 'ACH-01',
    category: 'Achar',
    name: 'Buff Achar',
    unit: '400g Jar',
    price: 650,
    image: IMG_ACHAR,
    desc: 'Spiced buff cured with timur, roasted mustard seeds, and mustard oil.'
  },
  {
    id: 'ACH-02',
    category: 'Achar',
    name: 'Chicken Achar',
    unit: '400g Jar',
    price: 600,
    image: IMG_ACHAR,
    desc: 'Marinated chicken slow-cooked with traditional spices and tangy seasoning.'
  },
  {
    id: 'ACH-03',
    category: 'Achar',
    name: 'Dalley Ko Achar',
    unit: '350g Jar',
    price: 420,
    image: IMG_ACHAR,
    desc: 'Red round chillies blended with garlic, ginger, and roasted spices.'
  },
  {
    id: 'ACH-04',
    category: 'Achar',
    name: 'Mixed Veg Achar',
    unit: '400g Jar',
    price: 380,
    image: IMG_ACHAR,
    desc: 'Seasonal vegetables pickled with cured spices and sesame paste.'
  },
  {
    id: 'ACH-05',
    category: 'Achar',
    name: 'Methi Achar',
    unit: '350g Jar',
    price: 360,
    image: IMG_ACHAR,
    desc: 'Toasted fenugreek relish balanced with tangy notes and warm spices.'
  },
  {
    id: 'MAS-01',
    category: 'Masala',
    name: 'Newari Choila & Garam Masala',
    unit: '200g Pack',
    price: 280,
    image: IMG_MASALA,
    desc: 'Small-batch roasted and ground whole spices for home cooking.'
  }
];

let cart = [];

function createFallbackDataUrl(label) {
  const safeLabel = String(label).replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420">
    <rect width="600" height="420" fill="#EFE4D6"/>
    <text x="300" y="215" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#2B1E1A">${safeLabel}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function renderProducts(filter = 'all') {
  const grid = document.getElementById('productGrid');
  const filtered = filter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((item) => item.category === filter);

  grid.innerHTML = filtered.map((item) => {
    const fallback = createFallbackDataUrl(item.name);
    return `
      <article class="card">
        <div class="card-media">
          <span class="card-tag">${item.category}</span>
          <img
            src="${item.image}"
            alt="${item.name}"
            loading="lazy"
            data-fallback="${fallback}"
          />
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
    `;
  }).join('');

  grid.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallback && img.src !== img.dataset.fallback) {
        img.src = img.dataset.fallback;
      }
    });
  });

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
