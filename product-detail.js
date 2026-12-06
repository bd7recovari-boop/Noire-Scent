const CART_KEY = 'noireScentCart';

let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
let quantity = 1;

const productName = document.body.dataset.product;
const qtyOutput = document.getElementById('quantityValue');
const bagCount = document.getElementById('bagCount');
const drawerCount = document.getElementById('drawerCount');
const cartItems = document.getElementById('cartItems');
const drawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const toast = document.getElementById('toast');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

let toastTimer;

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function notify(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function getCartTotal() {
  return cart.reduce((total, item) => total + item.qty, 0);
}

function renderCart() {
  if (bagCount) bagCount.textContent = getCartTotal();
  if (drawerCount) drawerCount.textContent = `(${getCartTotal()})`;
  if (!cartItems) return;

  if (!cart.length) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your bag is waiting for something unforgettable.</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item, index) => `
        <div class="cart-item">
          <span>
            ${item.name}
            <small>· 100ml Eau de Parfum · Qty ${item.qty}</small>
          </span>
          <button
            data-remove="${index}"
            aria-label="Remove ${item.name}"
          >
            Remove
          </button>
        </div>
      `,
    )
    .join('');
}

function openCart() {
  drawer?.classList.add('open');
  overlay?.classList.add('open');
  drawer?.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  drawer?.classList.remove('open');
  overlay?.classList.remove('open');
  drawer?.setAttribute('aria-hidden', 'true');
}

function closeMenu() {
  mainNav?.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  if (menuToggle) menuToggle.textContent = '☰';
}

document.getElementById('quantityMinus')?.addEventListener('click', () => {
  quantity = Math.max(1, quantity - 1);
  if (qtyOutput) qtyOutput.textContent = quantity;
});

document.getElementById('quantityPlus')?.addEventListener('click', () => {
  quantity = Math.min(10, quantity + 1);
  if (qtyOutput) qtyOutput.textContent = quantity;
});

document.getElementById('detailAdd')?.addEventListener('click', () => {
  const existing = cart.find((item) => item.name === productName);

  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({ name: productName, qty: quantity });
  }

  saveCart();
  renderCart();
  notify(`${quantity} × ${productName} added to your bag.`);
});

document.getElementById('bagToggle')?.addEventListener('click', openCart);
document.getElementById('closeDrawer')?.addEventListener('click', closeCart);
document
  .getElementById('continueShopping')
  ?.addEventListener('click', closeCart);
overlay?.addEventListener('click', closeCart);

cartItems?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;

  cart.splice(Number(button.dataset.remove), 1);
  saveCart();
  renderCart();
  notify('Item removed from your bag.');
});

menuToggle?.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '×' : '☰';
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.querySelectorAll('.year').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

renderCart();

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  if (drawer?.classList.contains('open')) closeCart();
  if (mainNav?.classList.contains('open')) closeMenu();
});

const revealTargets = document.querySelectorAll(
  '.detail-gallery,.detail-copy,.related-card',
);

if (
  'IntersectionObserver' in window &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 },
  );

  revealTargets.forEach((target) => {
    target.classList.add('reveal');
    revealObserver.observe(target);
  });
}

window.addEventListener('pageshow', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.body.classList.remove('page-enter');
  void document.body.offsetWidth;
  document.body.classList.add('page-enter');
});
