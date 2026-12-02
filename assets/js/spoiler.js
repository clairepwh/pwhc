document.addEventListener('click', event => {
    const spoiler = event.target.closest('.inline-spoiler');
    if (!spoiler || event.target.closest('a')) return;

    const button = spoiler.querySelector('button');
    const content = button.nextElementSibling;
    content.hidden = !content.hidden;
    button.setAttribute('aria-expanded', String(!content.hidden));
    button.setAttribute('aria-label', content.hidden ? '顯示隱藏文字' : '收起：' + content.textContent);
    button.focus({ preventScroll: true });
});
