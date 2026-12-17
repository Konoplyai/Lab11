/**
 * Попередній перегляд перевіреного товару: картка з шаблону ЛР 8 і об'єкт
 * моделі у форматі JSON. Усе виводиться через textContent і властивості,
 * тож введене користувачем не розбирається як розмітка.
 */
import { createCard } from './card.js';
/**
 * imageUrl - тимчасова адреса вибраного файлу (URL.createObjectURL), бо
 * файл ще не завантажено на сервер; null - лишити зображення з даних.
 */
export function renderPreview(section, item, template, baseHref, imageUrl = null) {
    const card = createCard(item, template, baseHref);
    if (imageUrl !== null) {
        const image = card.querySelector('.product-card__image');
        image.removeAttribute('srcset');
        image.src = imageUrl;
    }
    section.querySelector('.preview__list').replaceChildren(card);
    section.querySelector('.preview__json').textContent = JSON.stringify(item, null, 2);
    section.hidden = false;
}
/** Ховає попередній перегляд (після скидання форми). */
export function hidePreview(section) {
    section.hidden = true;
    section.querySelector('.preview__list').replaceChildren();
    section.querySelector('.preview__json').textContent = '';
}
//# sourceMappingURL=preview.js.map