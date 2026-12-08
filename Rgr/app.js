document.addEventListener('DOMContentLoaded', () => {
    let appData = { rooms: [], gallery: [] };

    // ==========================================
    // 1. DARK / LIGHT MODE (localStorage)
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const htmlEl = document.documentElement;

    function applyTheme(theme) {
        if (theme === 'dark') {
            htmlEl.classList.add('dark');
            themeIcon.textContent = '☀️';
        } else {
            htmlEl.classList.remove('dark');
            themeIcon.textContent = '🌙';
        }
    }

    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const isDark = htmlEl.classList.contains('dark');
        const newTheme = isDark ? 'light' : 'dark';
        localStorage.setItem('theme', newTheme);
        applyTheme(newTheme);
    });

    // ==========================================
    // 2. SPA-НАВІГАЦІЯ (4 логічні сторінки)
    // ==========================================
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page-section');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    function navigateTo(pageId) {
        pages.forEach(page => page.classList.remove('active'));
        const targetPage = document.getElementById(`page-${pageId}`);
        if (targetPage) {
            targetPage.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        mobileMenu.classList.add('hidden');
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const pageId = link.getAttribute('data-page');
            if (pageId) {
                e.preventDefault();
                navigateTo(pageId);
            }
        });
    });

    // ==========================================
    // 3. ЗАВАНТАЖЕННЯ MOCK-ДАНИХ (data.json)
    // ==========================================
    async function loadData() {
        try {
            const response = await fetch('data.json');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            appData = await response.json();

            renderGallery(appData.gallery);
            renderRooms(appData.rooms);
            populateCalculatorSelect(appData.rooms);
            calculatePrice();
        } catch (error) {
            console.error('Помилка завантаження data.json:', error);
            document.getElementById('rooms-container').innerHTML =
                `<p class="col-span-full text-center text-red-500">Не вдалося завантажити дані. Запустіть проєкт через локальний сервер (Live Server).</p>`;
        }
    }

    // Рендер слайдера Swiper.js
    function renderGallery(gallery) {
        const wrapper = document.getElementById('gallery-wrapper');
        wrapper.innerHTML = gallery.map(item => `
            <div class="swiper-slide relative h-72 sm:h-96">
                <img src="${item.url}" alt="${item.title}" class="w-full h-full object-cover">
                <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                    <p class="text-white font-semibold text-lg">${item.title}</p>
                </div>
            </div>
        `).join('');

        new Swiper('.mySwiper', {
            loop: true,
            autoplay: { delay: 4000, disableOnInteraction: false },
            pagination: { el: '.swiper-pagination', clickable: true },
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        });
    }

    // Рендер карток номерів
    function renderRooms(rooms) {
        const container = document.getElementById('rooms-container');
        container.innerHTML = rooms.map(room => `
            <article class="bg-white dark:bg-stone-800 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 shadow-sm flex flex-col">
                <img src="${room.image}" alt="${room.name}" class="h-52 w-full object-cover">
                <div class="p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div>
                        <div class="flex justify-between items-start gap-2 mb-2">
                            <h3 class="text-xl font-bold">${room.name}</h3>
                            <span class="px-2.5 py-1 bg-brand-100 dark:bg-emerald-900/40 text-brand-700 dark:text-emerald-300 text-xs font-bold rounded-lg whitespace-nowrap">
                                до ${room.maxGuests} осіб
                            </span>
                        </div>
                        <p class="text-sm text-stone-600 dark:text-stone-300 mb-3">${room.description}</p>
                        <ul class="text-xs text-stone-500 dark:text-stone-400 space-y-1">
                            ${room.features.map(f => `<li>✓ ${f} (${room.area} м²)</li>`).join('')}
                        </ul>
                    </div>
                    <div class="pt-4 border-t border-stone-100 dark:border-stone-700 flex items-center justify-between">
                        <div>
                            <span class="text-xl font-extrabold text-brand-700 dark:text-emerald-400">${room.pricePerNight} грн</span>
                            <span class="text-xs text-stone-500">/ ніч</span>
                        </div>
                        <button onclick="selectRoomForCalc('${room.id}')" class="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition">
                            Розрахувати
                        </button>
                    </div>
                </div>
            </article>
        `).join('');
    }

    // Фільтрація номерів
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => {
                b.classList.remove('bg-brand-600', 'text-white');
                b.classList.add('bg-stone-200', 'dark:bg-stone-800');
            });
            btn.classList.add('bg-brand-600', 'text-white');
            btn.classList.remove('bg-stone-200', 'dark:bg-stone-800');

            const maxGuests = btn.getAttribute('data-guests');
            if (maxGuests === 'all') {
                renderRooms(appData.rooms);
            } else {
                const filtered = appData.rooms.filter(r => r.maxGuests <= parseInt(maxGuests, 10));
                renderRooms(filtered);
            }
        });
    });

    // Перехід з картки номера одразу в калькулятор
    window.selectRoomForCalc = function(roomId) {
        const selectEl = document.getElementById('calc-room');
        if (selectEl) {
            selectEl.value = roomId;
            calculatePrice();
            navigateTo('calculator');
        }
    };

    // ==========================================
    // 4. КАЛЬКУЛЯТОР ВАРТОСТІ (Бізнес-логіка + Edge Cases)
    // ==========================================
    const roomSelect = document.getElementById('calc-room');
    const nightsInput = document.getElementById('calc-nights');
    const guestsInput = document.getElementById('calc-guests');
    const optBreakfast = document.getElementById('opt-breakfast');
    const optSpa = document.getElementById('opt-spa');
    const optPets = document.getElementById('opt-pets');

    function populateCalculatorSelect(rooms) {
        roomSelect.innerHTML = rooms.map(room =>
            `<option value="${room.id}">${room.name} (${room.pricePerNight} грн/ніч, макс. ${room.maxGuests} гостей)</option>`
        ).join('');
    }

    function calculatePrice() {
        const selectedRoom = appData.rooms.find(r => r.id === roomSelect.value);
        if (!selectedRoom) return;

        const errNights = document.getElementById('error-nights');
        const errGuests = document.getElementById('error-guests');
        errNights.classList.add('hidden');
        errGuests.classList.add('hidden');

        // Defensive programming: захист від NaN, порожніх полів, від'ємних та дробових чисел
        let nights = Math.floor(Number(nightsInput.value));
        let guests = Math.floor(Number(guestsInput.value));

        if (isNaN(nights) || nights < 1) {
            errNights.textContent = 'Мінімум 1 ніч';
            errNights.classList.remove('hidden');
            nights = 1;
        } else if (nights > 30) {
            errNights.textContent = 'Максимум 30 ночей для онлайн-розрахунку';
            errNights.classList.remove('hidden');
            nights = 30;
        }

        if (isNaN(guests) || guests < 1) {
            errGuests.textContent = 'Мінімум 1 гість';
            errGuests.classList.remove('hidden');
            guests = 1;
        } else if (guests > selectedRoom.maxGuests) {
            errGuests.textContent = `Для цього номера максимум ${selectedRoom.maxGuests} гостей`;
            errGuests.classList.remove('hidden');
            guests = selectedRoom.maxGuests;
        }

        // Розрахунок базової вартості
        const baseCost = selectedRoom.pricePerNight * nights;

        // Додаткові послуги
        let extrasCost = 0;
        if (optBreakfast.checked) extrasCost += 250 * guests * nights;
        if (optSpa.checked) extrasCost += 400 * nights;
        if (optPets.checked) extrasCost += 300;

        // Знижка за тривалість проживання (10% від 5 ночей, 15% від 10 ночей)
        let discountRate = 0;
        if (nights >= 10) discountRate = 0.15;
        else if (nights >= 5) discountRate = 0.10;

        const discountAmount = Math.round(baseCost * discountRate);
        const totalCost = baseCost + extrasCost - discountAmount;

        // Вивід результатів
        document.getElementById('summary-base').textContent = `${baseCost.toLocaleString('uk-UA')} грн`;
        document.getElementById('summary-extras').textContent = `${extrasCost.toLocaleString('uk-UA')} грн`;
        document.getElementById('summary-discount').textContent = discountAmount > 0 ? `-${discountAmount.toLocaleString('uk-UA')} грн (${discountRate * 100}%)` : '0 грн';
        document.getElementById('summary-total').textContent = `${totalCost.toLocaleString('uk-UA')} грн`;
    }

    [roomSelect, nightsInput, guestsInput, optBreakfast, optSpa, optPets].forEach(el => {
        el.addEventListener('input', calculatePrice);
        el.addEventListener('change', calculatePrice);
    });

    document.getElementById('demo-book-btn').addEventListener('click', () => {
        const toast = document.getElementById('booking-toast');
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 5000);
    });

    // ==========================================
    // 5. ВАЛІДАЦІЯ ФОРМИ ЗВОРОТНОГО ЗВ'ЯЗКУ (RegExp)
    // ==========================================
    const contactForm = document.getElementById('contact-form');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        const nameVal = document.getElementById('user-name').value.trim();
        const phoneVal = document.getElementById('user-phone').value.trim();
        const emailVal = document.getElementById('user-email').value.trim();
        const msgVal = document.getElementById('user-message').value.trim();

        // Регулярні вирази
        const nameRegex = /^[А-ЯІЇЄҐа-яіїєґA-Za-z\s'-]{2,40}$/;
        const phoneRegex = /^\+380\d{9}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        // Перевірка імені
        const errName = document.getElementById('err-name');
        if (!nameRegex.test(nameVal)) {
            errName.textContent = 'Введіть коректне ім’я (від 2 літер, без цифр).';
            errName.classList.remove('hidden');
            isValid = false;
        } else {
            errName.classList.add('hidden');
        }

        // Перевірка телефону
        const errPhone = document.getElementById('err-phone');
        if (!phoneRegex.test(phoneVal)) {
            errPhone.textContent = 'Введіть номер у форматі +380XXXXXXXXX (наприклад, +380671234567).';
            errPhone.classList.remove('hidden');
            isValid = false;
        } else {
            errPhone.classList.add('hidden');
        }

        // Перевірка Email
        const errEmail = document.getElementById('err-email');
        if (!emailRegex.test(emailVal)) {
            errEmail.textContent = 'Введіть коректну електронну адресу (наприклад, user@domain.com).';
            errEmail.classList.remove('hidden');
            isValid = false;
        } else {
            errEmail.classList.add('hidden');
        }

        // Перевірка повідомлення
        const errMsg = document.getElementById('err-message');
        if (msgVal.length < 10) {
            errMsg.textContent = 'Повідомлення має містити щонайменше 10 символів.';
            errMsg.classList.remove('hidden');
            isValid = false;
        } else {
            errMsg.classList.add('hidden');
        }

        if (isValid) {
            contactForm.reset();
            const successBox = document.getElementById('form-success');
            successBox.classList.remove('hidden');
            setTimeout(() => successBox.classList.add('hidden'), 5000);
        }
    });

    // Старт завантаження даних
    loadData();
});