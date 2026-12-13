const site = document.querySelector('.site');
const toggle = document.querySelector('#theme-toggle');

toggle.addEventListener('click', () => {
    const isDark = site.classList.toggle('dark');
    site.classList.toggle('light', !isDark);
    toggle.textContent = isDark ? 'Light mode' : 'Dark mode';
});
