const progressRail = document.querySelector('#scroll-progress');
const yarnFill = document.querySelector('#yarn-fill');
const progressCat = document.querySelector('#progress-cat');
const yarnBall = document.querySelector('#yarn-ball');

let previousScroll = window.scrollY;
let stopRunning;

function updateProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
    const railWidth = progressRail.clientWidth;
    const ballPosition = 50 + (railWidth - 61) * progress;
    const yarnEnd = progress === 1 ? railWidth : ballPosition;

    yarnFill.style.transform = `scaleX(${yarnEnd / railWidth})`;
    progressCat.style.left = `${ballPosition - 34}px`;
    yarnBall.style.left = `${ballPosition}px`;
    yarnBall.style.setProperty('--roll', `${progress * railWidth * 4}deg`);

    if (previousScroll !== window.scrollY) {
        previousScroll = window.scrollY;
        progressRail.classList.add('is-running');
        clearTimeout(stopRunning);
        stopRunning = setTimeout(() => progressRail.classList.remove('is-running'), 140);
    }
}

document.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
