const CART_KEY = 'noireScentCart';

let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');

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

document.querySelectorAll('.add-button').forEach((button) => {
  button.addEventListener('click', () => {
    const name = button.dataset.product;
    const found = cart.find((item) => item.name === name);

    if (found) {
      found.qty += 1;
    } else {
      cart.push({ name, qty: 1 });
    }

    saveCart();
    renderCart();
    notify(`${name} added to your bag.`);
  });
});

document.getElementById('bagToggle')?.addEventListener('click', openCart);
document.getElementById('closeDrawer')?.addEventListener('click', closeCart);
document.getElementById('continueShopping')?.addEventListener('click', closeCart);
overlay?.addEventListener('click', closeCart);

cartItems?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;

  cart.splice(Number(button.dataset.remove), 1);
  saveCart();
  renderCart();
  notify('Item removed from your bag.');
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((item) => {
      item.classList.remove('active');
    });

    button.classList.add('active');

    const filter = button.dataset.filter;
    document.querySelectorAll('.product-card').forEach((card) => {
      const categories = card.dataset.category.split(' ');
      card.classList.toggle(
        'hidden',
        filter !== 'all' && !categories.includes(filter),
      );
    });
  });
});

menuToggle?.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '×' : '☰';
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.getElementById('searchToggle')?.addEventListener('click', () => {
  document
    .getElementById('collection')
    ?.scrollIntoView({ behavior: 'smooth' });
  notify('Browse the signature fragrance collection.');
});

document.getElementById('newsletterForm')?.addEventListener('submit', (event) => {
  event.preventDefault();

  const input = event.currentTarget.querySelector('input');
  document.getElementById('newsletterMessage').textContent =
    'Thank you for your interest. Newsletter signup will be connected when your email service is configured.';
  input.value = '';
  notify('Thank you for subscribing!');
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

renderCart();

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  if (drawer?.classList.contains('open')) closeCart();
  if (mainNav?.classList.contains('open')) closeMenu();
});

const revealTargets = document.querySelectorAll(
  '.hero-copy,.hero-visual,.section-heading,.product-card,.benefits>div,' +
    '.story-image,.story-copy,.quote-section blockquote,.closing-banner',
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
