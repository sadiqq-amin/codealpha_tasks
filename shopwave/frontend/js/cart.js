// Local cart for guests + synced cart for logged-in users
const cartStore = {
  _local: [],

  getLocal() {
    try { return JSON.parse(localStorage.getItem('sw_cart') || '[]'); } catch { return []; }
  },
  saveLocal(items) { localStorage.setItem('sw_cart', JSON.stringify(items)); },

  async get() {
    if (auth.isLoggedIn()) {
      const res = await api.get('/cart');
      return Array.isArray(res) ? res : [];
    }
    return this.getLocal();
  },

  async add(productId, quantity = 1, productData = null) {
    if (auth.isLoggedIn()) {
      const res = await api.post('/cart', { productId, quantity });
      updateCartBadge();
      return res;
    } else {
      const local = this.getLocal();
      const existing = local.find(i => i.productId === productId);
      if (existing) { existing.quantity += quantity; }
      else { local.push({ productId, quantity, product: productData }); }
      this.saveLocal(local);
      updateCartBadge();
      return local;
    }
  },

  async updateItem(itemId, quantity) {
    if (auth.isLoggedIn()) {
      const res = await api.put(`/cart/${itemId}`, { quantity });
      updateCartBadge();
      return res;
    }
  },

  async remove(itemId) {
    if (auth.isLoggedIn()) {
      const res = await api.delete(`/cart/${itemId}`);
      updateCartBadge();
      return res;
    } else {
      const local = this.getLocal().filter(i => i._id !== itemId && i.productId !== itemId);
      this.saveLocal(local);
      updateCartBadge();
      return local;
    }
  },

  async clear() {
    if (auth.isLoggedIn()) {
      await api.delete('/cart/clear');
    }
    this.saveLocal([]);
    updateCartBadge();
  }
};

async function updateCartBadge() {
  const count = document.getElementById('cartCount');
  if (!count) return;
  let n = 0;
  if (auth.isLoggedIn()) {
    const items = await api.get('/cart');
    if (Array.isArray(items)) n = items.reduce((s, i) => s + (i.quantity || 1), 0);
  } else {
    const local = cartStore.getLocal();
    n = local.reduce((s, i) => s + (i.quantity || 1), 0);
  }
  count.textContent = n;
  count.classList.add('bump');
  setTimeout(() => count.classList.remove('bump'), 300);
}

async function addToCart(productId, quantity = 1, productData = null) {
  if (!auth.isLoggedIn()) {
    openModal('authModal');
    showToast('Sign in to add items to your cart', 'error');
    return;
  }
  const res = await cartStore.add(productId, quantity, productData);
  if (!res || res.error || res.message) {
    showToast(res?.message || 'Could not add to cart', 'error');
  } else {
    showToast('Added to cart! 🛒');
    updateCartBadge();
  }
}
