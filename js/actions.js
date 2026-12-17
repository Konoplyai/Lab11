/**
 * Дії користувача в картках каталогу. Один делегований обробник на
 * списку обробляє клацання на кнопках усіх карток, зокрема тих, що
 * з'являться після наступних рендерів. Стан зберігається в атрибутах
 * ARIA, які розуміють і CSS, і програми екранного доступу.
 */
/** Перемикає aria-pressed кнопки «У вибране», повертає новий стан. */
export function toggleFavorite(button) {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
    return !pressed;
}
/** Показує або ховає повний опис картки й змінює текст кнопки. */
export function toggleDescription(button, card) {
    const description = card.querySelector('.product-card__description');
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    description.hidden = expanded;
    button.querySelector('.product-card__toggle-text').textContent = expanded ? 'Показати опис' : 'Сховати опис';
    return !expanded;
}
/** Кількість карток у списку, позначених «у вибраному». */
export function countFavorites(list) {
    return list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
}
/**
 * Створює обробник клацань для списку каталогу. Після натискання «У вибране»
 * викликає onFavoriteToggle(id, pressed): точка входу оновлює набір
 * вибраних товарів і лічильник, тож вибране переживає повторні рендери.
 */
export function createCatalogClickHandler(onFavoriteToggle) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null || !event.currentTarget.contains(button)) {
            return;
        }
        const card = button.closest('.product-card');
        if (button.dataset.action === 'favorite') {
            const pressed = toggleFavorite(button);
            onFavoriteToggle(Number(card.dataset.id), pressed);
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map