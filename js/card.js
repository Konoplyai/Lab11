/**
 * Створення картки каталогу з об'єкта даних за шаблоном <template>.
 * Функція нічого не шукає на сторінці й нікуди не вставляє картку:
 * шаблон і базову адресу отримує через параметри, повертає готовий <li>.
 * Дані виводяться лише через textContent, властивості й атрибути.
 */
import { buildDetailsUrl, buildImagePath, formatAvailability, formatCategory, formatDate, formatPrice, formatQuantity, } from './format.js';
import { createHighlightedText } from './highlight.js';
/**
 * options.favorite - чи товар у вибраному (стан кнопки «У вибране»
 * зберігається в точці входу й переживає повторні рендери);
 * options.query - пошуковий запит для виділення збігу в назві.
 */
export function createCard(item, template, baseHref, options = {}) {
    const { favorite = false, query = '' } = options;
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.product-card');
    const detailsUrl = buildDetailsUrl(item.id, baseHref);
    card.id = `product-${item.id}`;
    card.dataset.id = String(item.id);
    const titleLink = card.querySelector('.product-card__link');
    titleLink.replaceChildren(...createHighlightedText(item.title, query));
    titleLink.href = detailsUrl;
    const image = card.querySelector('.product-card__image');
    image.src = buildImagePath(item.image, 400);
    image.srcset = `${buildImagePath(item.image, 400)} 400w, ${buildImagePath(item.image, 800)} 800w`;
    image.alt = item.imageAlt;
    card.querySelector('.product-card__summary').textContent = item.summary;
    // Повний опис схований атрибутом hidden; id будується з id товару,
    // тож він унікальний, і кнопка посилається на нього через aria-controls
    const description = card.querySelector('.product-card__description');
    description.id = `description-${item.id}`;
    description.textContent = item.description;
    const toggle = card.querySelector('[data-action="toggle-description"]');
    toggle.setAttribute('aria-controls', description.id);
    toggle.querySelector('.visually-hidden').textContent = `: ${item.title}`;
    const favoriteButton = card.querySelector('[data-action="favorite"]');
    favoriteButton.setAttribute('aria-pressed', String(favorite));
    favoriteButton.querySelector('.visually-hidden').textContent = `: ${item.title}`;
    const category = card.querySelector('.product-card__category');
    category.dataset.category = item.category; // колір бейджа з ЛР 5
    category.textContent = formatCategory(item.category);
    // data-in-stock на позначці: за ним ЛР 5 додає ✔ / ✖ і приглушує
    // картку через .product-card:has([data-in-stock="false"])
    const status = card.querySelector('.product-card__status');
    status.dataset.inStock = String(item.inStock);
    status.textContent = formatAvailability(item.inStock);
    const price = card.querySelector('.product-card__price data');
    price.value = String(item.price);
    price.textContent = formatPrice(item.price);
    card.querySelector('.product-card__price-unit').textContent = item.priceUnit ? ` ${item.priceUnit}` : '';
    const stock = card.querySelector('.product-card__stock data');
    stock.value = String(item.stock);
    stock.textContent = formatQuantity(item.stock);
    const date = card.querySelector('.product-card__date time');
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const more = card.querySelector('.product-card__more');
    more.href = detailsUrl;
    more.querySelector('.visually-hidden').textContent = `: ${item.title}`;
    return fragment.firstElementChild;
}
//# sourceMappingURL=card.js.map