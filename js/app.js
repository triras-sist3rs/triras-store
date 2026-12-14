const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyIyA5s9Rr0LntH0ibJggUzarY-pJy4L2nSGPa9DWMY93XMOewp2keiwvx2JgJoomFNGw/exec';

const FALLBACK_PRODUCTS = [
  { id: 'YOM-01', category: 'Yomari', name: 'Chaku & Khuwa Yomari', unit: 'Set of 4 pcs', price: 320, stock: 20, reorderLevel: 5, status: 'In Stock', image: 'img/products/yomari-chaku-khuwa.jpg', desc: 'Steamed rice-flour dumplings filled with melted chaku, sesame, and khuwa.' },
  { id: 'YOM-02', category: 'Yomari', name: 'Khuwa Special Yomari', unit: 'Set of 4 pcs', price: 360, stock: 15, reorderLevel: 5, status: 'In Stock', image: 'img/products/yomari-khuwa.jpg', desc: 'Stuffed with slow-reduced creamy milk solids and subtle cardamom.' },
  { id: 'ACH-01', category: 'Achar', name: 'Buff Achar', unit: '400g Jar', price: 650, stock: 12, reorderLevel: 4, status: 'In Stock', image: 'img/products/achar-buff.jpg', desc: 'Spiced buff cured with timur, roasted mustard seeds, and mustard oil.' },
  { id: 'ACH-02', category: 'Achar', name: 'Chicken Achar', unit: '400g Jar', price: 600, stock: 12, reorderLevel: 4, status: 'In Stock', image: 'img/products/achar-chicken.jpg', desc: 'Marinated chicken slow-cooked with traditional spices and tangy seasoning.' },
  { id: 'ACH-03', category: 'Achar', name: 'Dalley Ko Achar', unit: '350g Jar', price: 420, stock: 15, reorderLevel: 4, status: 'In Stock', image: 'img/products/achar-dalley.jpg', desc: 'Red round chillies blended with garlic, ginger, and roasted spices.' },
  { id: 'ACH-04', category: 'Achar', name: 'Mixed Veg Achar', unit: '400g Jar', price: 380, stock: 15, reorderLevel: 4, status: 'In Stock', image: 'img/products/achar-mixed-veg.jpg', desc: 'Seasonal vegetables pickled with cured spices and sesame paste.' },
  { id: 'ACH-05', category: 'Achar', name: 'Methi Achar', unit: '350g Jar', price: 360, stock: 15, reorderLevel: 4, status: 'In Stock', image: 'img/products/achar-methi.jpg', desc: 'Toasted fenugreek relish balanced with tangy notes and warm spices.' }
];

let products = [...FALLBACK_PRODUCTS];
let financeEntries = [];
let staffMembers = [];
let currentFilter = 'all';
let cart = [];

function getTodayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseAmount(val) {
  if (typeof val === 'number') return isFinite(val) ? val : 0;
  const s = String(val || '').trim();
  if (!s) return 0;
  const isParenNeg = s.startsWith('(') && s.endsWith(')');
  const num = Number(s.replace(/[^0-9.-]/g, ''));
  if (!isFinite(num)) return 0;
  return isParenNeg && num > 0 ? -num : num;
}

async function postApi(payload) {
  if (!SCRIPT_URL || !SCRIPT_URL.startsWith('https://script.google.com/')) {
    throw new Error('SCRIPT_URL is not set. Paste your /exec Web App URL at line 1 of js/app.js.');
  }

  let res;
  try {
    res = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  } catch (netErr) {
    throw new Error('Could not reach Apps Script Web App. Check SCRIPT_URL and ensure Web App access is set to "Anyone".');
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (parseErr) {
    if (text.includes('<!DOCTYPE html>') || text.includes('Sign in')) {
      throw new Error('Apps Script returned a Google login page. Set "Who has access" to "Anyone" and deploy a New version.');
    }
    throw new Error('Invalid response from Apps Script: ' + text.slice(0, 140));
  }
}

async function loadProductsFromSheet() {
  renderProducts();
  if (!SCRIPT_URL || !SCRIPT_URL.startsWith('https://script.google.com/')) {
    return;
  }
  try {
    const res = await fetch(`${SCRIPT_URL}?action=getProducts`);
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.products) && data.products.length > 0) {
      products = data.products;
      renderProducts();
    }
  } catch (err) {
    console.warn('Using fallback catalog:', err);
  }
}

/* ---------- Catalog & Cart ---------- */
function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const activeBtn = document.querySelector('#categoryFilters .filter-btn.active');
  const filter = activeBtn ? (activeBtn.dataset.category || 'all') : (currentFilter || 'all');
  currentFilter = filter;

  const source = Array.isArray(products) && products.length > 0 ? products : FALLBACK_PRODUCTS;
  const filtered = filter === 'all'
    ? source
    : source.filter((item) => String(item.category || '').toLowerCase() === filter.toLowerCase());

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-msg">No items available in this category right now.</p>';
    return;
  }

  grid.innerHTML = filtered.map((item) => {
    const stock = Number(item.stock ?? 0);
    const outOfStock = stock <= 0;
    const pillClass = outOfStock ? 'out' : (item.status === 'Low Stock' ? 'low' : '');
    const pillText = outOfStock ? 'Out of Stock' : `${stock} left`;

    return `
      <article class="card">
        <div class="card-media">
          <span class="card-tag">${item.category}</span>
          <span class="stock-pill ${pillClass}">${pillText}</span>
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div class="card-body">
          <h3 class="card-title">${item.name}</h3>
          <p class="card-desc">${item.desc}</p>
          <div class="card-footer">
            <div class="price">Rs. ${item.price} <span>/ ${item.unit}</span></div>
            <button class="btn btn-primary add-to-cart-btn" data-id="${item.id}" type="button" ${outOfStock ? 'disabled' : ''}>
              ${outOfStock ? 'Sold Out' : '+ Add'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((c) => c.id === productId);
  const nextQty = existing ? existing.qty + 1 : 1;

  if (nextQty > Number(product.stock)) {
    alert(`Only ${product.stock} left in stock for ${product.name}.`);
    return;
  }

  if (existing) {
    existing.qty = nextQty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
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

/* ---------- Staff Session & Dashboard ---------- */
function getStaffSession() {
  try {
    return JSON.parse(sessionStorage.getItem('triras_staff') || 'null');
  } catch {
    return null;
  }
}

function setStaffSession(session) {
  if (session) {
    sessionStorage.setItem('triras_staff', JSON.stringify(session));
  } else {
    sessionStorage.removeItem('triras_staff');
  }
  syncStaffUI();
}

async function syncStaffUI() {
  const session = getStaffSession();
  const dashboard = document.getElementById('staffDashboard');
  const loginBtn = document.getElementById('openLoginBtn');
  if (!dashboard || !loginBtn) return;

  if (!session) {
    dashboard.classList.add('hidden');
    loginBtn.textContent = 'Owner Login';
    return;
  }

  dashboard.classList.remove('hidden');
  loginBtn.textContent = `Staff: ${session.staff.fullName}`;
  const nameLabel = document.getElementById('staffNameLabel');
  if (nameLabel) nameLabel.textContent = session.staff.fullName;
  resetFinanceFormMode(session.staff.fullName);
  await loadStaffDashboard();
}

function resetFinanceFormMode(defaultStaffName = '') {
  const form = document.getElementById('financeForm');
  if (form) form.reset();

  document.getElementById('editTxnId').value = '';
  document.getElementById('finDate').value = getTodayYMD();
  document.getElementById('financeFormTitle').textContent = 'Daily Money In / Out';
  document.getElementById('financeFormSub').textContent = "Log today's or a previous transaction, or click Edit on any entry below.";
  document.getElementById('finSubmitBtn').textContent = 'Save Entry';
  document.getElementById('cancelEditTxnBtn').classList.add('hidden');

  if (defaultStaffName) {
    const paidBySel = document.getElementById('finPaidBy');
    if (paidBySel && [...paidBySel.options].some((o) => o.value === defaultStaffName)) {
      paidBySel.value = defaultStaffName;
    }
  }
}

function startEditFinanceEntry(txnId) {
  const entry = financeEntries.find((e) => e.txnId === txnId);
  if (!entry) return;

  document.getElementById('editTxnId').value = entry.txnId;
  document.getElementById('finDate').value = entry.date || getTodayYMD();
  document.getElementById('finType').value = entry.type || 'Purchase';
  document.getElementById('finStatus').value = entry.paymentStatus || 'Paid';
  document.getElementById('finCategory').value = entry.categoryOrItem || '';
  document.getElementById('finDesc').value = entry.description === '—' ? '' : (entry.description || '');
  document.getElementById('finAmount').value = entry.amount || '';

  const paidBySel = document.getElementById('finPaidBy');
  if (entry.paidBy && ![...paidBySel.options].some((o) => o.value === entry.paidBy)) {
    const opt = document.createElement('option');
    opt.value = entry.paidBy;
    opt.textContent = entry.paidBy;
    paidBySel.appendChild(opt);
  }
  paidBySel.value = entry.paidBy || 'Store Cash';

  document.getElementById('financeFormTitle').textContent = `Edit Transaction (${entry.txnId})`;
  document.getElementById('financeFormSub').textContent = 'Update fields below and save to recalculate balances.';
  document.getElementById('finSubmitBtn').textContent = 'Update Transaction';
  document.getElementById('cancelEditTxnBtn').classList.remove('hidden');

  document.getElementById('financeForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function loadStaffDashboard() {
  const session = getStaffSession();
  if (!session) return;

  try {
    const data = await postApi({ action: 'getDashboard', token: session.token });
    if (!data.ok) {
      alert(data.message || 'Session expired. Please sign in again.');
      setStaffSession(null);
      return;
    }

    if (Array.isArray(data.products) && data.products.length > 0) {
      products = data.products;
    }
    staffMembers = data.staffList || [];
    populateStaffDropdowns(session.staff.fullName);

    renderProducts();
    renderStaffStockList();
    renderFinanceData(data.finance);
    renderRecentOrders(data.orders || []);
  } catch (err) {
    alert(err.message || 'Could not load staff dashboard.');
  }
}

function populateStaffDropdowns(currentStaffName) {
  const paidBySelect = document.getElementById('finPaidBy');
  const filterSelect = document.getElementById('stmtPaidBy');
  if (!paidBySelect || !filterSelect) return;

  const names = staffMembers.map((s) => s.fullName);
  if (currentStaffName && !names.includes(currentStaffName)) {
    names.unshift(currentStaffName);
  }

  const prevPaidBy = paidBySelect.value || currentStaffName;
  paidBySelect.innerHTML = [
    ...names.map((name) => `<option value="${name}" ${name === currentStaffName ? 'selected' : ''}>${name}</option>`),
    '<option value="Store Cash">Store Cash</option>'
  ].join('');
  if (prevPaidBy && [...paidBySelect.options].some((o) => o.value === prevPaidBy)) {
    paidBySelect.value = prevPaidBy;
  }

  const prevFilter = filterSelect.value || 'all';
  filterSelect.innerHTML = [
    '<option value="all">All Staff</option>',
    ...names.map((name) => `<option value="${name}">${name}</option>`),
    '<option value="Store Cash">Store Cash</option>',
    '<option value="Customer">Customer</option>'
  ].join('');
  filterSelect.value = prevFilter;
}

/* ---------- Generic Add / Edit Product Modal ---------- */
function openProductModal(product = null) {
  const isEdit = Boolean(product);
  document.getElementById('productModalTitle').textContent = isEdit ? `Edit ${product.name}` : 'Add New Product';
  document.getElementById('productModalSub').textContent = isEdit
    ? 'Update product details, price, or stock in Google Sheets.'
    : 'Enter new product details to add to the store catalog.';
  document.getElementById('prodSubmitBtn').textContent = isEdit ? 'Save Changes' : 'Add Product';

  document.getElementById('prodEditId').value = isEdit ? product.id : '';
  document.getElementById('prodName').value = isEdit ? product.name : '';
  document.getElementById('prodCategory').value = isEdit ? product.category : 'Achar';
  document.getElementById('prodUnit').value = isEdit ? product.unit : '';
  document.getElementById('prodPrice').value = isEdit ? product.price : '';
  document.getElementById('prodStock').value = isEdit ? product.stock : 10;
  document.getElementById('prodReorder').value = isEdit ? (product.reorderLevel ?? 4) : 4;
  document.getElementById('prodImage').value = isEdit ? product.image : 'img/products/achar-mixed-veg.jpg';
  document.getElementById('prodDesc').value = isEdit ? product.desc : '';

  openModal('productModal');
}

function renderStaffStockList() {
  const container = document.getElementById('staffStockList');
  if (!container) return;

  container.innerHTML = products.map((item) => `
    <div class="stock-row">
      <div class="stock-meta">
        <strong>${item.name}</strong>
        <span>${item.category} • ${item.unit} • ${item.status}</span>
      </div>
      <div class="stock-controls">
        <label class="mini-field">
          Price (Rs.)
          <input type="number" min="1" step="1" class="stock-input" id="price-${item.id}" value="${item.price}" />
        </label>
        <label class="mini-field">
          Stock
          <input type="number" min="0" step="1" class="stock-input" id="stock-${item.id}" value="${item.stock}" />
        </label>
        <button class="btn btn-primary btn-sm save-stock-btn" data-id="${item.id}" type="button">Save</button>
        <button class="btn btn-outline btn-sm edit-prod-btn" data-id="${item.id}" type="button">Edit</button>
        <button class="btn btn-danger-outline btn-sm delete-prod-btn" data-id="${item.id}" type="button">Delete</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.save-stock-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const session = getStaffSession();
      if (!session) return;
      const productId = btn.dataset.id;
      const newPrice = Number(document.getElementById(`price-${productId}`).value);
      const newStock = Number(document.getElementById(`stock-${productId}`).value);

      btn.disabled = true;
      btn.textContent = '...';
      try {
        const res = await postApi({
          action: 'updateProduct',
          token: session.token,
          productId,
          newPrice,
          newStock
        });

        if (!res.ok) {
          alert(res.message || 'Could not update product.');
          return;
        }
        if (Array.isArray(res.products)) products = res.products;
        renderProducts();
        renderStaffStockList();
        alert(res.message);
      } catch (err) {
        alert(err.message || 'Error updating product.');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save';
      }
    });
  });

  container.querySelectorAll('.edit-prod-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = products.find((p) => p.id === btn.dataset.id);
      if (product) openProductModal(product);
    });
  });

  container.querySelectorAll('.delete-prod-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const session = getStaffSession();
      if (!session) return;
      const product = products.find((p) => p.id === btn.dataset.id);
      if (!product) return;

      if (!confirm(`Delete "${product.name}" from Google Sheets?`)) return;

      btn.disabled = true;
      btn.textContent = '...';
      try {
        const res = await postApi({
          action: 'deleteProduct',
          token: session.token,
          productId: product.id
        });

        if (!res.ok) {
          alert(res.message || 'Could not delete product.');
          return;
        }
        if (Array.isArray(res.products)) products = res.products;
        renderProducts();
        renderStaffStockList();
        alert(res.message);
      } catch (err) {
        alert(err.message || 'Error deleting product.');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Delete';
      }
    });
  });
}

function isOwnerRole() {
  const session = getStaffSession();
  return String(session?.staff?.role || '').trim().toLowerCase() === 'owner';
}

function handleDeleteFinanceEntry(txnId) {
  return async () => {
    const session = getStaffSession();
    if (!session) return;
    if (!isOwnerRole()) {
      alert('Only Owner can delete transactions.');
      return;
    }
    if (!confirm(`Delete transaction ${txnId}? This will recalculate running balances.`)) return;

    try {
      const res = await postApi({
        action: 'deleteFinanceEntry',
        token: session.token,
        txnId
      });
      if (!res.ok) {
        alert(res.message || 'Could not delete transaction.');
        return;
      }
      if (document.getElementById('editTxnId')?.value === txnId) {
        resetFinanceFormMode(session.staff.fullName);
      }
      renderFinanceData(res.finance);
      alert(res.message || 'Transaction deleted.');
    } catch (err) {
      alert(err.message || 'Error deleting transaction.');
    }
  };
}

function renderTodayTransactions() {
  const container = document.getElementById('todayTransactionsList');
  if (!container) return;

  const today = getTodayYMD();
  const todayRows = financeEntries.filter((r) => r.date === today);

  if (!todayRows.length) {
    container.innerHTML = '<p class="staff-note">No transactions logged for today yet.</p>';
    return;
  }

  const canDelete = isOwnerRole();
  container.innerHTML = [...todayRows].reverse().map((r) => `
    <div class="today-txn-item">
      <div>
        <strong>${r.type}: ${r.categoryOrItem}</strong>
        <span class="today-txn-meta">${r.txnId} • Paid by ${r.paidBy || '—'} • ${r.paymentStatus}</span>
      </div>
      <div class="stock-controls">
        <strong>Rs. ${r.amount}</strong>
        <button class="btn btn-outline btn-sm edit-txn-btn" data-id="${r.txnId}" type="button">Edit</button>
        ${canDelete ? `<button class="btn btn-danger-outline btn-sm del-txn-btn" data-id="${r.txnId}" type="button">Delete</button>` : ''}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.edit-txn-btn').forEach((btn) => {
    btn.addEventListener('click', () => startEditFinanceEntry(btn.dataset.id));
  });

  if (canDelete) {
    container.querySelectorAll('.del-txn-btn').forEach((btn) => {
      btn.addEventListener('click', handleDeleteFinanceEntry(btn.dataset.id));
    });
  }
}

function renderFinanceData(fin) {
  if (!fin) return;
  document.getElementById('statSales').textContent = `Rs. ${parseAmount(fin.totalSales)}`;
  document.getElementById('statExpenses').textContent = `Rs. ${parseAmount(fin.totalPurchasesExpenses)}`;
  document.getElementById('statNet').textContent = `Rs. ${parseAmount(fin.netMoneyLeft)}`;
  document.getElementById('statPending').textContent = `Rs. ${parseAmount(fin.pendingReceivable)}`;

  if (Array.isArray(fin.entries)) {
    financeEntries = fin.entries;
  } else if (Array.isArray(fin.recent)) {
    financeEntries = fin.recent;
  }

  renderTodayTransactions();
  renderStatementTable();
}

function getFilteredStatementRows() {
  const fromEl = document.getElementById('stmtFromDate');
  const toEl = document.getElementById('stmtToDate');
  const paidByEl = document.getElementById('stmtPaidBy');
  const typeEl = document.getElementById('stmtType');

  const fromDate = fromEl ? fromEl.value : '';
  const toDate = toEl ? toEl.value : '';
  const paidBy = paidByEl ? paidByEl.value : 'all';
  const type = typeEl ? typeEl.value : 'all';

  return financeEntries.filter((row) => {
    if (fromDate && row.date < fromDate) return false;
    if (toDate && row.date > toDate) return false;
    if (paidBy && paidBy !== 'all' && row.paidBy !== paidBy) return false;
    if (type && type !== 'all' && row.type !== type) return false;
    return true;
  });
}

function renderStatementTable() {
  const rows = getFilteredStatementRows();
  const tbody = document.getElementById('statementBody');
  const breakdownBar = document.getElementById('staffBreakdownBar');
  if (!tbody || !breakdownBar) return;

  const totalsByStaff = {};
  rows.forEach((r) => {
    const who = r.paidBy || 'Unassigned';
    if (!totalsByStaff[who]) totalsByStaff[who] = { out: 0, in: 0 };
    const amt = parseAmount(r.amount);
    if (r.type === 'Sale') {
      totalsByStaff[who].in += amt;
    } else {
      totalsByStaff[who].out += amt;
    }
  });

  const staffKeys = Object.keys(totalsByStaff);
  breakdownBar.innerHTML = staffKeys.length
    ? staffKeys.map((who) => {
        const t = totalsByStaff[who];
        return `<span class="breakdown-chip"><strong>${who}:</strong> Spent Rs. ${t.out} • Sales Rs. ${t.in}</span>`;
      }).join('')
    : '';

  const canDelete = isOwnerRole();
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="10">No matching transactions found.</td></tr>';
    return;
  }

  const displayRows = [...rows].reverse();
  tbody.innerHTML = displayRows.map((r) => `
    <tr>
      <td><strong>${r.txnId}</strong></td>
      <td>${r.date}</td>
      <td><span class="type-pill ${r.type === 'Sale' ? 'sale' : ''}">${r.type}</span></td>
      <td>${r.categoryOrItem}</td>
      <td>${r.description || '—'}</td>
      <td>${r.paidBy || '—'}</td>
      <td>${r.paymentStatus}</td>
      <td>Rs. ${parseAmount(r.amount)}</td>
      <td>Rs. ${parseAmount(r.runningBalance)}</td>
      <td>
        <div class="stock-controls">
          <button class="btn btn-outline btn-sm edit-txn-btn" data-id="${r.txnId}" type="button">Edit</button>
          ${canDelete ? `<button class="btn btn-danger-outline btn-sm del-txn-btn" data-id="${r.txnId}" type="button">Delete</button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.edit-txn-btn').forEach((btn) => {
    btn.addEventListener('click', () => startEditFinanceEntry(btn.dataset.id));
  });

  if (canDelete) {
    tbody.querySelectorAll('.del-txn-btn').forEach((btn) => {
      btn.addEventListener('click', handleDeleteFinanceEntry(btn.dataset.id));
    });
  }
}

function exportStatementToExcel() {
  const rows = getFilteredStatementRows();
  if (!rows.length) {
    alert('No transactions to export for the selected filters.');
    return;
  }

  const headers = [
    'Txn ID', 'Date', 'Type', 'Item / Category', 'Notes',
    'Paid By', 'Payment Status', 'Amount (NPR)', 'Running Balance (NPR)', 'Recorded By'
  ];
  const csvLines = [headers.join(',')];

  rows.forEach((r) => {
    const cells = [
      r.txnId,
      r.date,
      r.type,
      r.categoryOrItem,
      r.description || '',
      r.paidBy || '',
      r.paymentStatus,
      parseAmount(r.amount),
      parseAmount(r.runningBalance),
      r.recordedBy || ''
    ].map((val) => `"${String(val).replace(/"/g, '""')}"`);
    csvLines.push(cells.join(','));
  });

  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `Triras_Statement_${getTodayYMD()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderRecentOrders(orders) {
  const tbody = document.getElementById('staffOrdersBody');
  if (!tbody) return;

  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="6">No orders yet.</td></tr>';
    return;
  }

  tbody.innerHTML = orders.map((o) => `
    <tr>
      <td><strong>${o.OrderID}</strong><br /><small>${o.Date}</small></td>
      <td>${o.CustomerName}<br /><small>${o.Phone} • ${o.Address}</small></td>
      <td>${o.ItemsSummary}</td>
      <td>Rs. ${parseAmount(o.TotalAmount_NPR)}</td>
      <td>
        <select class="order-pay-select" data-id="${o.OrderID}">
          <option value="Pending" ${o.PaymentStatus === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Paid" ${o.PaymentStatus === 'Paid' ? 'selected' : ''}>Paid</option>
        </select>
      </td>
      <td>
        <select class="order-status-select" data-id="${o.OrderID}">
          <option value="New" ${o.OrderStatus === 'New' ? 'selected' : ''}>New</option>
          <option value="Preparing" ${o.OrderStatus === 'Preparing' ? 'selected' : ''}>Preparing</option>
          <option value="Delivered" ${o.OrderStatus === 'Delivered' ? 'selected' : ''}>Delivered</option>
          <option value="Cancelled" ${o.OrderStatus === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.order-pay-select, .order-status-select').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const session = getStaffSession();
      if (!session) return;
      const orderId = sel.dataset.id;
      const paymentStatus = tbody.querySelector(`.order-pay-select[data-id="${orderId}"]`).value;
      const orderStatus = tbody.querySelector(`.order-status-select[data-id="${orderId}"]`).value;

      try {
        const res = await postApi({
          action: 'updateOrderStatus',
          token: session.token,
          orderId,
          paymentStatus,
          orderStatus
        });
        if (!res.ok) alert(res.message || 'Failed to update order.');
      } catch (err) {
        alert(err.message || 'Error updating order.');
      }
    });
  });
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function bindEvents() {
  document.querySelectorAll('#categoryFilters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#categoryFilters .filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.category || 'all';
      renderProducts();
    });
  });

  document.getElementById('openCartBtn')?.addEventListener('click', () => openModal('cartDrawer'));
  document.getElementById('closeCartBtn')?.addEventListener('click', () => closeModal('cartDrawer'));

  document.getElementById('openLoginBtn')?.addEventListener('click', () => {
    if (getStaffSession()) {
      document.getElementById('staffDashboard')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      openModal('loginModal');
    }
  });
  document.getElementById('closeLoginBtn')?.addEventListener('click', () => closeModal('loginModal'));

  document.getElementById('openAddProductBtn')?.addEventListener('click', () => openProductModal(null));
  document.getElementById('closeProductModalBtn')?.addEventListener('click', () => closeModal('productModal'));

  document.getElementById('cancelEditTxnBtn')?.addEventListener('click', () => {
    const session = getStaffSession();
    resetFinanceFormMode(session?.staff?.fullName || '');
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => setStaffSession(null));
  document.getElementById('refreshDashboardBtn')?.addEventListener('click', loadStaffDashboard);
  document.getElementById('exportExcelBtn')?.addEventListener('click', exportStatementToExcel);

  ['stmtFromDate', 'stmtToDate', 'stmtPaidBy', 'stmtType'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', renderStatementTable);
  });

  ['cartDrawer', 'loginModal', 'productModal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) closeModal(id);
    });
  });

  document.getElementById('orderForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Please add at least one item to your order.');
      return;
    }

    const submitBtn = document.getElementById('placeOrderBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Placing Order...';

    try {
      const res = await postApi({
        action: 'createOrder',
        customerName: document.getElementById('custName').value.trim(),
        phone: document.getElementById('custPhone').value.trim(),
        address: document.getElementById('custAddress').value.trim(),
        items: cart
      });

      if (!res.ok) {
        alert(res.message || 'Could not place order.');
        return;
      }

      alert(`${res.message} Total: Rs. ${res.totalAmount}`);
      cart = [];
      e.target.reset();
      updateCartUI();
      closeModal('cartDrawer');
      await loadProductsFromSheet();
      if (getStaffSession()) await loadStaffDashboard();
    } catch (err) {
      alert(err.message || 'Error placing order.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place Order';
    }
  });

  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('loginSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';

    try {
      const res = await postApi({
        action: 'login',
        username: document.getElementById('loginUser').value.trim(),
        password: document.getElementById('loginPass').value.trim()
      });

      if (!res.ok) {
        alert(res.message || 'Invalid credentials.');
        return;
      }

      e.target.reset();
      closeModal('loginModal');
      setStaffSession({ token: res.token, staff: res.staff });
    } catch (err) {
      alert(err.message || 'Error signing in.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';
    }
  });

  document.getElementById('financeForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const session = getStaffSession();
    if (!session) return;

    const editTxnId = document.getElementById('editTxnId').value.trim();
    const isEdit = Boolean(editTxnId);
    const submitBtn = document.getElementById('finSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = isEdit ? 'Updating...' : 'Saving...';

    try {
      const payload = {
        action: isEdit ? 'updateFinanceEntry' : 'addFinanceEntry',
        token: session.token,
        date: document.getElementById('finDate').value,
        paidBy: document.getElementById('finPaidBy').value,
        type: document.getElementById('finType').value,
        paymentStatus: document.getElementById('finStatus').value,
        categoryOrItem: document.getElementById('finCategory').value.trim(),
        description: document.getElementById('finDesc').value.trim(),
        amount: Number(document.getElementById('finAmount').value)
      };
      if (isEdit) payload.txnId = editTxnId;

      const res = await postApi(payload);
      if (!res.ok) {
        alert(res.message || 'Could not save entry.');
        return;
      }

      resetFinanceFormMode(session.staff.fullName);
      renderFinanceData(res.finance);
      alert(res.message);
    } catch (err) {
      alert(err.message || 'Error saving entry.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save Entry';
    }
  });

  document.getElementById('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const session = getStaffSession();
    if (!session) return;

    const editId = document.getElementById('prodEditId').value.trim();
    const isEdit = Boolean(editId);
    const submitBtn = document.getElementById('prodSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = isEdit ? 'Saving...' : 'Adding...';

    try {
      const payload = {
        action: isEdit ? 'updateProduct' : 'addProduct',
        token: session.token,
        name: document.getElementById('prodName').value.trim(),
        category: document.getElementById('prodCategory').value,
        unit: document.getElementById('prodUnit').value.trim(),
        price: Number(document.getElementById('prodPrice').value),
        stock: Number(document.getElementById('prodStock').value),
        reorderLevel: Number(document.getElementById('prodReorder').value),
        image: document.getElementById('prodImage').value.trim() || 'img/products/achar-mixed-veg.jpg',
        desc: document.getElementById('prodDesc').value.trim()
      };
      if (isEdit) {
        payload.productId = editId;
        payload.newPrice = payload.price;
        payload.newStock = payload.stock;
      }

      const res = await postApi(payload);
      if (!res.ok) {
        alert(res.message || 'Could not save product.');
        return;
      }

      if (Array.isArray(res.products)) products = res.products;
      renderProducts();
      renderStaffStockList();
      closeModal('productModal');
      alert(res.message);
    } catch (err) {
      alert(err.message || 'Error saving product.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = isEdit ? 'Save Changes' : 'Add Product';
    }
  });
}

function initApp() {
  bindEvents();
  loadProductsFromSheet();
  syncStaffUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}