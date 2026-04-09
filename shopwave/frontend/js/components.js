function starsHtml(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = '';
  for (let i = 0; i < 5; i++) {
    if (i < full) html += '★';
    else if (i === full && half) html += '½';
    else html += '☆';
  }
  return html;
}

function productCard(p) {
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : null;
  const badgeClass = p.badge === 'Sale' ? 'badge-sale' : p.badge === 'New' ? 'badge-new' : 'badge-hot';
  return `
    <article class="product-card" onclick="window.location.href='/pages/product.html?id=${p._id}'">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'" />
        ${p.badge ? `<span class="product-badge ${badgeClass}">${p.badge}${discount ? ' −'+discount+'%' : ''}</span>` : ''}
        <button class="wishlist-btn" onclick="event.stopPropagation()">♡</button>
      </div>
      <div class="product-info">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">
          <span class="stars">${starsHtml(p.rating)}</span>
          <span>(${p.numReviews})</span>
        </div>
        <div class="product-footer">
          <div class="price-wrap">
            <span class="price">$${p.price.toFixed(2)}</span>
            ${p.originalPrice ? `<span class="original-price">$${p.originalPrice.toFixed(2)}</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart('${p._id}', 1, ${JSON.stringify(p).replace(/"/g, '&quot;')})">
            Add
          </button>
        </div>
      </div>
    </article>
  `;
}

function orderStatusBadge(status) {
  const map = { processing: 'status-processing', shipped: 'status-shipped', delivered: 'status-delivered', cancelled: 'status-cancelled' };
  return `<span class="order-status ${map[status] || ''}">${status}</span>`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatCurrency(n) {
  return '$' + (Number(n) || 0).toFixed(2);
}
