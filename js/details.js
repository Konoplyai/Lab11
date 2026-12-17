/**
 * Сторінка деталей: пошук товару за параметром адреси і рендер за шаблоном.
 * findProduct і buildPageTitle - чисті функції; решта отримує шаблони,
 * контейнер і базову адресу через параметри й нічого не шукає на сторінці сама.
 */
import { buildDetailsUrl, buildImagePath, formatAvailability, formatCategory, formatDate, formatPrice, formatQuantity, } from './format.js';
const SITE_NAME = 'Грядка';
/**
 * Значення з адресного рядка - дані від користувача: приймаємо лише
 * додатне ціле число без зайвих символів, інакше товару немає.
 */
export function findProduct(products, rawId) {
    if (rawId === null || !/^[1-9][0-9]{0,5}$/.test(rawId)) {
        return null;
    }
    const id = Number(rawId);
    return products.find((item) => item.id === id) ?? null;
}
/** «Назва товару — Грядка» або «Позицію не знайдено — Грядка». */
export function buildPageTitle(title) {
    return `${title ?? 'Позицію не знайдено'} — ${SITE_NAME}`;
}
/** Пара «назва - значення» для списку характеристик (div > dt + dd). */
function createDetailRow(name, value) {
    const row = document.createElement('div');
    row.className = 'product__detail';
    const term = document.createElement('dt');
    term.textContent = name;
    const definition = document.createElement('dd');
    if (value instanceof Node) {
        definition.append(value);
    }
    else {
        definition.textContent = value;
    }
    row.append(term, definition);
    return { row, definition };
}
/** Елемент <data> з машиночитаним значенням і текстом для людини. */
function createData(value, text) {
    const data = document.createElement('data');
    data.value = String(value);
    data.textContent = text;
    return data;
}
function fillCharacteristics(list, item) {
    const category = createDetailRow('Категорія', formatCategory(item.category));
    category.definition.className = 'product__category';
    category.definition.dataset.category = item.category;
    const price = createDetailRow('Ціна', createData(item.price, formatPrice(item.price)));
    price.definition.className = 'product__price';
    if (item.priceUnit) {
        price.definition.append(` ${item.priceUnit}`);
    }
    const date = document.createElement('time');
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const status = createDetailRow('Наявність', formatAvailability(item.inStock));
    status.definition.dataset.inStock = String(item.inStock);
    list.replaceChildren(category.row, createDetailRow('Артикул', item.sku).row, price.row, createDetailRow('На складі', createData(item.stock, formatQuantity(item.stock))).row, createDetailRow('Надійшов', date).row, status.row, ...item.specs.map((spec) => createDetailRow(spec.name, spec.value).row));
}
/** Рядки таблиці фасувань з вкладеного масиву packages. */
function fillPackages(table, item) {
    table.querySelector('caption').textContent = `Доступні фасування: ${item.title}`;
    const rows = item.packages.map((pack) => {
        const row = document.createElement('tr');
        const label = document.createElement('th');
        label.scope = 'row';
        label.textContent = pack.label;
        const contents = document.createElement('td');
        contents.textContent = pack.contents;
        const price = document.createElement('td');
        price.className = 'data-table__num';
        price.append(createData(pack.price, formatPrice(pack.price)));
        row.append(label, contents, price);
        return row;
    });
    table.querySelector('tbody').replaceChildren(...rows);
}
/** Створює <article> товару з шаблону; нікуди його не вставляє. */
export function createProductView(item, template) {
    const fragment = template.content.cloneNode(true);
    const article = fragment.querySelector('.product');
    article.id = `product-${item.id}`;
    article.dataset.id = String(item.id);
    article.querySelector('.product__title').textContent = item.title;
    const sizes = [400, 800];
    article.querySelector('source').srcset = sizes
        .map((width) => `${buildImagePath(item.image, width).replace('.jpg', '.webp')} ${width}w`).join(', ');
    const image = article.querySelector('.product__image');
    image.src = buildImagePath(item.image, 800);
    image.srcset = sizes.map((width) => `${buildImagePath(item.image, width)} ${width}w`).join(', ');
    image.alt = item.imageAlt;
    fillCharacteristics(article.querySelector('.product__details'), item);
    article.querySelector('.product__description').textContent = item.description;
    fillPackages(article.querySelector('.data-table'), item);
    const form = article.querySelector('.review-form');
    form.elements.id.value = String(item.id);
    form.elements.productId.value = String(item.id);
    return article;
}
/** Показує товар або стан «не знайдено» в контейнері сторінки. */
export function renderProduct(item, root, productTemplate, notFoundTemplate) {
    if (item === null) {
        root.replaceChildren(notFoundTemplate.content.cloneNode(true));
        return false;
    }
    root.replaceChildren(createProductView(item, productTemplate));
    return true;
}
/** Останній пункт хлібних крихт - назва товару, середній - його категорія. */
export function updateBreadcrumbs(list, item, baseHref) {
    const category = list.querySelector('.breadcrumbs__category');
    const current = list.querySelector('.breadcrumbs__current');
    if (item === null) {
        category.hidden = true;
        current.textContent = 'Позицію не знайдено';
        current.href = new URL('details.html', baseHref).href;
        return;
    }
    const categoryUrl = new URL('index.html', baseHref);
    categoryUrl.searchParams.set('category', item.category);
    const categoryLink = category.querySelector('a');
    categoryLink.href = categoryUrl.href;
    categoryLink.textContent = formatCategory(item.category);
    current.textContent = item.title;
    current.href = buildDetailsUrl(item.id, baseHref);
}
//# sourceMappingURL=details.js.map