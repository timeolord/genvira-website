document.documentElement.classList.add('js');

document.querySelectorAll('.home-vector').forEach(vector => {
    vector.disabled = false;
    vector.removeAttribute('aria-hidden');
    vector.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') vector.classList.add('is-hovered');
    });
    vector.addEventListener('pointerleave', () => vector.classList.remove('is-hovered'));
    vector.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse') return;
        vector.setPointerCapture(event.pointerId);
        vector.classList.add('is-held');
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
        vector.addEventListener(type, () => vector.classList.remove('is-held'));
    });
});

const menu_toggle = document.querySelector('.menu-toggle');
const site_navigation = document.querySelector('#site-navigation');
if (menu_toggle && site_navigation) {
    function close_menu() {
        menu_toggle.setAttribute('aria-expanded', 'false');
        site_navigation.classList.remove('is-open');
    }
    menu_toggle.addEventListener('click', () => {
        const expanded = menu_toggle.getAttribute('aria-expanded') !== 'true';
        menu_toggle.setAttribute('aria-expanded', String(expanded));
        site_navigation.classList.toggle('is-open', expanded);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu_toggle.getAttribute('aria-expanded') === 'true') {
            close_menu();
            menu_toggle.focus();
        }
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.site-header')) close_menu();
    });
}

const platform = document.querySelector('[data-platform]');
if (platform) {
    const steps = [...platform.querySelectorAll('[data-step]')];
    const panels = [...platform.querySelectorAll('[data-panel]')];
    let highlighted_part = null;
    function highlight_part(part) {
        if (part === highlighted_part) return;
        highlighted_part?.classList.remove('is-hovered');
        part?.classList.add('is-hovered');
        highlighted_part = part;
    }
    function choose_step(step) {
        highlight_part(null);
        steps.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.step === step)));
        panels.forEach(panel => { panel.hidden = panel.dataset.panel !== step; });
    }
    platform.addEventListener('pointerover', event => {
        if (event.pointerType === 'mouse') highlight_part(event.target.closest('.platform-part'));
    });
    platform.addEventListener('pointerleave', () => highlight_part(null));
    steps.forEach((button, index) => {
        button.addEventListener('click', () => choose_step(button.dataset.step));
        button.addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? steps.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + steps.length) % steps.length;
            steps[next].focus();
            choose_step(steps[next].dataset.step);
        });
    });
    choose_step('design');
}

const research_controls = document.querySelector('[data-research-controls]');
if (research_controls) {
    research_controls.hidden = false;
    const buttons = [...research_controls.querySelectorAll('[data-filter]')];
    const search = document.querySelector('#research-search');
    const entries = [...document.querySelectorAll('.research-archive .research-entry')];
    const status = document.querySelector('[data-filter-status]');
    const empty_results = document.querySelector('.empty-results');
    let active_filter = 'all';
    function filter_research() {
        const query = search.value.trim().toLocaleLowerCase();
        entries.forEach(entry => {
            entry.hidden = (active_filter !== 'all' && entry.dataset.kind !== active_filter) || !entry.textContent.toLocaleLowerCase().includes(query);
        });
        const count = entries.filter(entry => !entry.hidden).length;
        status.textContent = `${count} ${count === 1 ? 'update' : 'updates'} shown`;
        empty_results.hidden = count !== 0;
    }
    buttons.forEach(button => button.addEventListener('click', () => {
        active_filter = button.dataset.filter;
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        filter_research();
    }));
    search.addEventListener('input', filter_research);
    filter_research();
}

if ('IntersectionObserver' in window
    && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const text_observer = new IntersectionObserver(entries => {
        entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
            target.classList.add('text-entered');
            text_observer.unobserve(target);
        });
    });
    document.querySelectorAll('h2, h3, h4, h5, h6').forEach(target => text_observer.observe(target));
}
