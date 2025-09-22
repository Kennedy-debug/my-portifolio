// Utility functions using modern ES6+
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

// Theme management with local storage API
class ThemeManager {
    static #THEME_KEY = 'theme';
    static #root = document.documentElement;
    static #mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    static init() {
        const savedTheme = localStorage.getItem(this.#THEME_KEY);
        this.#root.dataset.theme = savedTheme || (this.#mediaQuery.matches ? 'dark' : 'light');
        $('.theme-toggle').onclick = () => this.toggle();
        this.#mediaQuery.onchange = e => this.#root.dataset.theme = e.matches ? 'dark' : 'light';
    }

    static toggle() {
        const newTheme = this.#root.dataset.theme === 'dark' ? 'light' : 'dark';
        this.#root.dataset.theme = newTheme;
        localStorage.setItem(this.#THEME_KEY, newTheme);
    }
}

// Enhanced form handling with EmailJS integration
class ContactForm {
    static #EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    #form;

    constructor(formId) {
        this.#form = $(formId);
        this.#form.onsubmit = e => this.handleSubmit(e);
    }

    async handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.#form);
        const data = Object.fromEntries(formData);

        if (!this.#validate(data)) return;

        try {
            await emailjs.send('default_service', 'template_id', {
                ...data,
                to_email: 'kennedythura217@gmail.com'
            });
            this.#form.reset();
            this.showNotification('Message sent successfully!', 'success');
        } catch (err) {
            this.showNotification('Failed to send message. Please try again.', 'error');
            console.error(err);
        }
    }

    #validate(data) {
        const validators = {
            name: v => v.trim() || 'Name is required',
            email: v => (v.trim() && ContactForm.#EMAIL_REGEX.test(v)) || 'Valid email required',
            message: v => v.trim() || 'Message is required'
        };

        return Object.entries(validators).every(([field, validator]) => {
            const result = validator(data[field]);
            if (result === true) return true;
            this.#showFieldError(field, result);
            return false;
        });
    }

    #showFieldError(field, message) {
        const container = this.#form.querySelector(`#${field}`).parentElement;
        const errorDiv = document.createElement('div');
        Object.assign(errorDiv, {
            className: 'error-message',
            textContent: message,
            style: 'color: var(--color-primary); font-size: 0.875rem; margin-top: 0.25rem'
        });
        container.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 3000);
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem',
            backgroundColor: type === 'success' ? '#4CAF50' : '#f44336',
            color: 'white',
            borderRadius: '4px',
            zIndex: '1000'
        });
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

// Project filtering with modern array methods
class ProjectFilter {
    static init() {
        const buttons = $$('.filter-btn');
        const projects = $$('.project-card');
        
        buttons.forEach(btn => {
            btn.onclick = () => {
                const category = btn.dataset.filter;
                buttons.forEach(b => b.classList.toggle('active', b === btn));
                projects.forEach(card => {
                    card.style.display = 
                        (category === 'all' || card.dataset.category === category) ? 'block' : 'none';
                });
            };
        });
    }
}

// Animation observer with modern IntersectionObserver
class AnimationObserver {
    static init() {
        const observer = new IntersectionObserver(
            entries => entries.forEach(entry => {
                if (entry.isIntersecting) {
                    Object.assign(entry.target.style, {
                        opacity: '1',
                        transform: 'translateY(0)'
                    });
                    observer.unobserve(entry.target);
                }
            }), 
            { threshold: 0.1, rootMargin: '50px' }
        );

        $$('.hero-content, .hero-image, .project-card').forEach(el => {
            Object.assign(el.style, {
                opacity: '0',
                transform: 'translateY(20px)',
                transition: 'all 0.5s ease-out'
            });
            observer.observe(el);
        });
    }
}

// Initialize all components
document.addEventListener('DOMContentLoaded', () => {
    emailjs.init("YOUR_USER_ID");
    ThemeManager.init();
    new ContactForm('#contact-form');
    ProjectFilter.init();
    AnimationObserver.init();
    $$('.skill-item').forEach(item => 
        item.querySelector('.skill-bar').style.setProperty('--level', `${item.dataset.level}%`)
    );
});
