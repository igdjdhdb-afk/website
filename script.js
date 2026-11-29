// ===== Копирование IP =====
function copyIP() {
    const ip = document.getElementById('serverIP').textContent;
    navigator.clipboard.writeText(ip).then(() => {
        const btn = document.querySelector('.copy-btn');
        const orig = btn.textContent;
        btn.textContent = '✅';
        setTimeout(() => btn.textContent = orig, 1500);
    });
}

// ===== Выбор срока привилегий =====
document.querySelectorAll('.tariffs').forEach(group => {
    group.querySelectorAll('.tariff').forEach(btn => {
        btn.addEventListener('click', () => {
            group.querySelectorAll('.tariff').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const card = group.closest('.card');
            const priceEl = card.querySelector('.price');
            const base = parseFloat(priceEl.dataset.base);
            const mult = parseFloat(btn.dataset.mult);
            priceEl.textContent = Math.round(base * mult).toLocaleString('ru-RU') + ' ₽';
        });
    });
});

// ===== Табы валюты =====
document.querySelectorAll('.ctab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.ctab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.currency-grid').forEach(g => g.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
});

// ===== Модалка =====
const modal = document.getElementById('modal');
const form = document.getElementById('payForm');
const selectedName = document.getElementById('selectedName');
const selectedPrice = document.getElementById('selectedPrice');
const selectedTerm = document.getElementById('selectedTerm');
const termLabel = document.getElementById('termLabel');

let currentOrder = { id: '', name: '', price: 0, days: null, type: null, amount: null };

// Покупка привилегии
document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const card = btn.closest('.card');
        const activeTariff = card.querySelector('.tariff.active');
        const base = parseFloat(card.querySelector('.price').dataset.base);
        const mult = parseFloat(activeTariff.dataset.mult);
        const days = parseInt(activeTariff.dataset.days);
        const price = Math.round(base * mult);

        currentOrder = {
            id: btn.dataset.id,
            name: btn.dataset.name,
            price: price,
            days: days,
            type: 'privilege',
            amount: null
        };

        termLabel.textContent = 'Срок';
        selectedName.textContent = btn.dataset.name;
        selectedPrice.textContent = price.toLocaleString('ru-RU') + ' ₽';
        selectedTerm.textContent = days === 0 ? 'Навсегда' : days + ' дней';

        modal.classList.add('active');
    });
});

// Покупка валюты
document.querySelectorAll('.buy-currency').forEach(btn => {
    btn.addEventListener('click', () => {
        currentOrder = {
            id: 'currency-' + btn.dataset.type,
            name: btn.dataset.name,
            price: parseInt(btn.dataset.price),
            days: null,
            type: btn.dataset.type,
            amount: parseInt(btn.dataset.amount)
        };

        termLabel.textContent = 'Тип';
        selectedName.textContent = btn.dataset.name;
        selectedPrice.textContent = currentOrder.price.toLocaleString('ru-RU') + ' ₽';
        selectedTerm.textContent = btn.dataset.type === 'coins' ? 'Монеты' : 'Токены';

        modal.classList.add('active');
    });
});

// Покупка акций
document.querySelectorAll('.buy-promo').forEach(btn => {
    btn.addEventListener('click', () => {
        currentOrder = {
            id: btn.dataset.id,
            name: btn.dataset.name,
            price: parseInt(btn.dataset.price),
            days: null,
            type: 'promo',
            amount: null
        };

        termLabel.textContent = 'Тип';
        selectedName.textContent = btn.dataset.name;
        selectedPrice.textContent = currentOrder.price.toLocaleString('ru-RU') + ' ₽';
        selectedTerm.textContent = 'Акция';

        modal.classList.add('active');
    });
});

// Закрытие модалки
document.querySelector('.close').addEventListener('click', () => modal.classList.remove('active'));
modal.addEventListener('click', e => {
    if (e.target === modal) modal.classList.remove('active');
});

// ===== Отправка формы =====
form.addEventListener('submit', e => {
    e.preventDefault();
    const nick = document.getElementById('nickname').value.trim();
    const email = document.getElementById('email').value.trim();

    if (!nick || nick.length < 3) return alert('Введи корректный ник');
    if (!email) return alert('Введи email');

    let termText;
    if (currentOrder.type === 'privilege') {
        termText = currentOrder.days === 0 ? 'навсегда' : currentOrder.days + ' дней';
    } else if (currentOrder.type === 'coins' || currentOrder.type === 'tokens') {
        termText = currentOrder.amount.toLocaleString('ru-RU') + ' ' +
            (currentOrder.type === 'coins' ? 'монет' : 'токенов');
    } else {
        termText = 'акция';
    }

    console.log('Заказ:', { ...currentOrder, nick, email });

    // TODO: тут отправка на бэкенд / платёжку
    alert(
        `Заказ сформирован!\n\n` +
        `Товар: ${currentOrder.name}\n` +
        `Тип: ${termText}\n` +
        `Цена: ${currentOrder.price} ₽\n` +
        `Ник: ${nick}\n` +
        `Email: ${email}`
    );

    modal.classList.remove('active');
    form.reset();
});

// ===== Плавный скролл по якорям =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== Подсветка активного пункта меню =====
const navLinks = document.querySelectorAll('nav a[href^="#"]');
const sections = [...navLinks].map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
        }
    });
}, { threshold: 0.4 });
sections.forEach(s => navObserver.observe(s));

// ===== ОТЗЫВЫ =====
const API_REVIEWS = 'reviews.php'; // PHP-файл рядом с index.html

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({
        '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[m]));
}

async function loadReviews() {
    const list = document.getElementById('reviewsList');
    if (!list) return;
    try {
        const res = await fetch(API_REVIEWS + '?action=list');
        const data = await res.json();
        if (!data || data.length === 0) {
            list.innerHTML = '<div class="reviews-empty">Пока нет отзывов — стань первым! 🚀</div>';
            return;
        }
        list.innerHTML = data.map(r => `
            <div class="review-card">
                <div class="review-head">
                    <span class="review-nick">${escapeHtml(r.nick)}</span>
                    <span class="review-stars">${'⭐'.repeat(r.rating)}</span>
                </div>
                <div class="review-date">${escapeHtml(r.date)}</div>
                <div class="review-text">${escapeHtml(r.text)}</div>
            </div>
        `).join('');
    } catch (e) {
        console.error('Ошибка загрузки отзывов:', e);
        list.innerHTML = '<div class="reviews-empty">Не удалось загрузить отзывы</div>';
    }
}

const reviewForm = document.getElementById('reviewForm');
if (reviewForm) {
    reviewForm.addEventListener('submit', async e => {
        e.preventDefault();
        const nick = document.getElementById('revNick').value.trim();
        const rating = parseInt(document.getElementById('revRating').value);
        const text = document.getElementById('revText').value.trim();

        if (nick.length < 3) return alert('Ник слишком короткий');
        if (text.length < 10) return alert('Напиши хотя бы 10 символов');

        const btn = reviewForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Отправка…';

        try {
            const res = await fetch(API_REVIEWS + '?action=add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nick, rating, text })
            });
            const data = await res.json();
            if (data.success) {
                reviewForm.reset();
                await loadReviews();
                alert('Спасибо за отзыв! 🎉');
            } else {
                alert(data.error || 'Ошибка отправки');
            }
        } catch (err) {
            console.error(err);
            alert('Не удалось отправить. Попробуй позже.');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Отправить отзыв';
        }
    });
}

loadReviews();