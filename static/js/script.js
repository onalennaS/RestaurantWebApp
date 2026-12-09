document.addEventListener('DOMContentLoaded', function () {
    const intro = document.getElementById('intro');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (intro) {
        const finish = function () {
            intro.classList.add('is-done');
        };
        if (reduceMotion) {
            finish();
        } else {
            window.setTimeout(finish, 1500);
        }
    }

    const heroStage = document.getElementById('heroStage');
    if (heroStage && window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
        heroStage.addEventListener('mousemove', function (event) {
            const bounds = heroStage.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            heroStage.style.setProperty('--px', (x * 18) + 'px');
            heroStage.style.setProperty('--py', (y * 14) + 'px');
        });
        heroStage.addEventListener('mouseleave', function () {
            heroStage.style.setProperty('--px', '0px');
            heroStage.style.setProperty('--py', '0px');
        });
    }

    const counters = document.querySelectorAll('[data-count]');
    const runCount = function (node) {
        const target = Number(node.getAttribute('data-count'));
        if (!target || reduceMotion) {
            node.textContent = String(target || node.textContent);
            return;
        }
        const start = performance.now();
        const duration = 1100;
        const step = function (now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            node.textContent = String(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    if (counters.length && 'IntersectionObserver' in window) {
        const countObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    runCount(entry.target);
                    countObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });
        counters.forEach(function (node) { countObserver.observe(node); });
    } else {
        counters.forEach(runCount);
    }

    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navbar = document.getElementById('navbar');
    const reserveFab = document.getElementById('reserveFab');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function () {
            const open = hamburger.classList.toggle('active');
            navMenu.classList.toggle('active', open);
            hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
            hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });

        navMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    function onScroll() {
        const scrolled = window.scrollY > 24;
        navbar?.classList.toggle('is-scrolled', scrolled);
        const pastHero = window.scrollY > window.innerHeight * 0.65;
        const onBooking = window.location.pathname.indexOf('booking') !== -1;
        reserveFab?.classList.toggle('is-visible', pastHero && !onBooking);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const revealItems = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.16 });
        revealItems.forEach(function (item) { observer.observe(item); });
    } else {
        revealItems.forEach(function (item) { item.classList.add('is-visible'); });
    }

    document.querySelectorAll('.menu-item').forEach(function (item) {
        item.setAttribute('data-reveal', '');
    });
    document.querySelectorAll('.menu-item').forEach(function (item, index) {
        item.style.setProperty('--d', (index % 3) * 0.08 + 's');
        item.classList.add('is-visible');
    });

    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const category = this.getAttribute('data-category');
            filterButtons.forEach(function (btn) { btn.classList.remove('active'); });
            this.classList.add('active');

            menuItems.forEach(function (item) {
                const match = category === 'all' || item.getAttribute('data-category') === category;
                if (match) {
                    item.classList.remove('hidden');
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(16px)';
                    requestAnimationFrame(function () {
                        item.style.opacity = '1';
                        item.style.transform = 'none';
                    });
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function (event) {
            let valid = true;
            valid = requireField('name', 'nameError', 'Please add the name for the booking.') && valid;
            valid = requireField('email', 'emailError', 'Please add an email so we can confirm.') && valid;
            valid = requireField('phone', 'phoneError', 'Please add a phone number.') && valid;
            valid = requireField('date', 'dateError', 'Choose a date.') && valid;
            valid = requireField('time', 'timeError', 'Choose a time.') && valid;
            valid = requireField('guests', 'guestsError', 'Tell us how many guests.') && valid;

            const dateInput = document.getElementById('date');
            if (dateInput && dateInput.value) {
                const chosen = new Date(dateInput.value + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (chosen < today) {
                    const error = document.getElementById('dateError');
                    if (error) error.textContent = 'That date has already passed.';
                    valid = false;
                }
            }

            if (!valid) {
                event.preventDefault();
                return;
            }
            setLoading(bookingForm);
        });
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (event) {
            const required = ['firstName', 'lastName', 'email', 'subject', 'message'];
            const missing = required.some(function (id) {
                const field = document.getElementById(id);
                return field && !field.value.trim();
            });
            if (missing) {
                event.preventDefault();
                return;
            }
            setLoading(contactForm);
        });
    }

    document.querySelectorAll('.faq-question').forEach(function (question) {
        question.addEventListener('click', function () {
            toggleFAQ(question);
        });
        question.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleFAQ(question);
            }
        });
        question.setAttribute('role', 'button');
        question.setAttribute('tabindex', '0');
    });
});

function requireField(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    if (!field || !error) return true;
    if (!field.value.trim()) {
        error.textContent = message;
        return false;
    }
    error.textContent = '';
    return true;
}

function setLoading(form) {
    const button = form.querySelector('button[type="submit"]');
    if (!button) return;
    button.classList.add('is-loading');
    button.disabled = true;
}

function toggleFAQ(question) {
    const item = question.closest('.faq-item');
    if (!item) return;
    const answer = item.querySelector('.faq-answer');
    const willOpen = !item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        if (openItem !== item) {
            openItem.classList.remove('open');
            const openAnswer = openItem.querySelector('.faq-answer');
            if (openAnswer) openAnswer.style.maxHeight = '0px';
        }
    });

    item.classList.toggle('open', willOpen);
    if (answer) {
        answer.style.maxHeight = willOpen ? answer.scrollHeight + 'px' : '0px';
    }
}
