/**
 * Чисті функції форматування: отримують значення через параметри
 * й повертають рядок. Не звертаються до DOM і не змінюють аргументів.
 */
const LOCALE = 'uk-UA';
const priceFormat = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'UAH',
    currencyDisplay: 'narrowSymbol', // «35 ₴», а не «35,00 грн»
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});
const numberFormat = new Intl.NumberFormat(LOCALE);
// timeZone: 'UTC' - рядок '2026-02-10' розбирається як північ UTC,
// тож і форматуємо в UTC, інакше в поясі із зсувом назад вийшло б 9 лютого
const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: 'UTC' });
const pluralRules = new Intl.PluralRules(LOCALE);
const CATEGORY_LABELS = {
    seeds: 'Насіння',
    seedlings: 'Саджанці та цибулини',
    soil: 'Ґрунти та добрива',
    tools: 'Інструменти',
    watering: 'Полив',
    greenhouse: 'Теплиці та укриття',
};
/** Коди всіх категорій у порядку чипів (зокрема тих, де поки немає товарів). */
export const CATEGORY_CODES = Object.keys(CATEGORY_LABELS);
/** Сезони посадки або використання товару (поле seasons, ЛР 10). */
export const SEASON_LABELS = {
    spring: 'Весна',
    summer: 'Літо',
    autumn: 'Осінь',
    winter: 'Зима',
};
/** Форми слова «символ» для повідомлень про довжину. */
export const CHAR_FORMS = { one: 'символ', few: 'символи', many: 'символів', other: 'символу' };
/** Форми слова «товар» для лічильника вибраного. */
export const PRODUCT_FORMS = { one: 'товар', few: 'товари', many: 'товарів', other: 'товару' };
/** 35 → «35 ₴», 35.5 → «35,5 ₴» */
export function formatPrice(value) {
    return priceFormat.format(value);
}
/** 2500 → «2 500 шт.» */
export function formatQuantity(count) {
    return `${numberFormat.format(count)} шт.`;
}
/** '2026-02-10' → «10 лютого 2026 р.» */
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
/** Форма слова для числа: pluralize(21, PRODUCT_FORMS) → «товар». */
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}
/** Текст лічильника: 1 → «У вибраному 1 товар», 5 → «У вибраному 5 товарів». */
export function formatFavoritesCount(count) {
    return `У вибраному ${count} ${pluralize(count, PRODUCT_FORMS)}`;
}
/** Повідомлення про результат: 1 → «Знайдено 1 товар», 0 → «Знайдено 0 товарів». */
export function formatFoundCount(count) {
    return `Знайдено ${count} ${pluralize(count, PRODUCT_FORMS)}`;
}
/** Код категорії → підпис для людини; невідомий код повертається як є. */
export function formatCategory(code) {
    return CATEGORY_LABELS[code] ?? code;
}
/** Позначка наявності для картки й сторінки деталей. */
export function formatAvailability(inStock) {
    return inStock ? 'Є в наявності' : 'Немає в наявності';
}
/**
 * Адреса сторінки деталей: buildDetailsUrl(2, 'https://…/Lab8/index.html')
 * → 'https://…/Lab8/details.html?id=2'. Значення кодує searchParams.
 */
export function buildDetailsUrl(id, baseHref) {
    const url = new URL('details.html', baseHref);
    url.searchParams.set('id', String(id));
    return url.href;
}
/** Адреса зображення потрібної ширини: ('pruner', 400) → 'images/products/pruner-400.jpg'. */
export function buildImagePath(name, width) {
    return `./images/products/${name}-${width}.jpg`;
}
//# sourceMappingURL=format.js.map