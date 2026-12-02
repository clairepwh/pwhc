'use strict';
const SITE = {
    name: 'Claire Pan',
    email: 'panclairewh@gmail.com',
    description: 'Claire Pan（潘維希）\n北一女中數理資優班\n圖論研究 / 資訊安全 / 程式設計\n資訊研習社第 39 屆社長、學術網管與講師\nTechGiCS / AIS3 / 數學科展'
};
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const toast = (message) => {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('visible');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('visible'), 2700);
};
$('#copyright-year').textContent = new Date().getFullYear();
if (/^\S+@\S+\.\S+$/.test(SITE.email)) {
    const link = $('#contact-link');
    const note = $('#contact-note');
    link.href = `mailto:${SITE.email}?subject=Hello%2C%20Claire!`;
    link.hidden = false;
    note.textContent = 'EMAIL / ' + SITE.email;
    note.hidden = false;
    SITE.description += '\nEmail: ' + SITE.email;
}
const bioDialog = $('#bio-dialog');
const openBio = () => {
    bioDialog.showModal();
    document.body.classList.add('modal-open');
};
const closeBio = () => {
    bioDialog.close();
    document.body.classList.remove('modal-open');
};
$('#copy-bio').addEventListener('click', openBio);
$('#bio-dialog-close').addEventListener('click', closeBio);
bioDialog.addEventListener('click', e => {
    if (e.target === bioDialog) closeBio();
});
bioDialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
$('#copy-bio-text').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(SITE.description);
        toast('名片文字已複製');
    } catch {
        const ta = document.createElement('textarea');
        ta.value = SITE.description;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.append(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        toast(ok ? '名片文字已複製' : '複製失敗，請改用 HTTPS 網址開啟。');
    }
});
// Navigation, scroll indicator, reveals.
const progressRail = $('#scroll-progress');
const yarnFill = $('#yarn-fill');
const progressCat = $('#progress-cat');
const yarnBall = $('#yarn-ball');
let lastScroll = window.scrollY;
let stopRunning;

const aboutGrid = $('.about-grid');
const aboutSequence = $('.about-sequence');
const aboutRegion = $('.about-scroll-region');
const aboutCards = $$('.about-cell');
const pinAbout = window.matchMedia('(prefers-reduced-motion: no-preference)');

let holdTop = 0;
let holdDistance = 0;

function measureAbout() {
    const header = $('.site-header');
    const headerHeight = header.getBoundingClientRect().height;
    const headerBottom = progressRail.offsetHeight + headerHeight;
    const availableHeight = window.innerHeight - headerBottom - 16;
    // Tall introductions can scroll past the header before the cards pause.
    holdTop = Math.min(headerBottom, window.innerHeight - 16 - aboutSequence.offsetHeight);
    const enabled = pinAbout.matches && aboutGrid.offsetHeight <= availableHeight;
    document.body.classList.toggle('about-scroll-enabled', enabled);
    holdDistance = Math.round(window.innerHeight * .65);
    document.body.style.setProperty('--about-hold-top', `${holdTop}px`);
    document.body.style.setProperty('--about-scroll-distance', `${holdDistance}px`);
    updateProgress();
}

const updateProgress = () => {
    const enabled = document.body.classList.contains('about-scroll-enabled');
    const fraction = (holdTop - aboutRegion.getBoundingClientRect().top) / holdDistance;
    aboutCards.forEach((card, index) => {
        card.classList.toggle('revealed', !enabled || fraction >= (index + .25) / aboutCards.length);
    });

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.max(0, Math.min(1, (scrollY + 1 >= max ? max : scrollY) / max)) : 0;
    const width = progressRail.clientWidth;
    const ball = 50 + (width - 61) * progress;
    const end = progress === 1 ? width : ball;
    yarnFill.style.transform = `scaleX(${end / width})`;
    progressCat.style.left = `${ball - 34}px`;
    yarnBall.style.left = `${ball}px`;
    yarnBall.style.setProperty('--roll', `${progress * width * 4}deg`);
    if (lastScroll !== scrollY) {
        lastScroll = scrollY;
        progressRail.classList.add('is-running');
        clearTimeout(stopRunning);
        stopRunning = setTimeout(() => progressRail.classList.remove('is-running'), 140);
    }

    let currentSection = '';
    ['work', 'about', 'lab', 'blog', 'contact'].forEach(id => {
        if (document.getElementById(id).getBoundingClientRect().top <= window.innerHeight * .35) {
            currentSection = id;
        }
    });
    $$('.nav a').forEach(link => {
        const isCurrent = link.getAttribute('href') === `#${currentSection}`;
        link.classList.toggle('current', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    });
};
document.addEventListener('scroll', updateProgress, {
    passive: true
});
window.addEventListener('resize', measureAbout);
pinAbout.addEventListener('change', measureAbout);
if ('ResizeObserver' in window) {
    const layoutObserver = new ResizeObserver(measureAbout);
    layoutObserver.observe(aboutRegion);
    layoutObserver.observe(aboutGrid);
    layoutObserver.observe($('.site-header'));
}
measureAbout();
$('#menu-toggle').addEventListener('click', () => {
    const nav = $('#navigation'),
        open = nav.classList.toggle('open');
    $('#menu-toggle').setAttribute('aria-expanded', String(open));
    $('#menu-toggle').textContent = open ? '×' : '≡';
});
$$('.nav a').forEach(a => a.addEventListener('click', () => {
    $('#navigation').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    $('#menu-toggle').textContent = '≡';
}));
if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
        }
    }), {
        threshold: .06,
        rootMargin: '0px 0px -18px 0px'
    });
    $$('[data-reveal]:not(.about-cell)').forEach(node => obs.observe(node));
} else $$('[data-reveal]').forEach(node => node.classList.add('revealed'));
