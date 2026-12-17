/**
 * Обробка колекції товарів: пошук, фільтри, сортування, статистика.
 * Усі функції чисті: отримують масив і параметри, повертають новий
 * масив або значення, не звертаються до DOM, не змінюють аргументів
 * і не читають глобального стану. Масив з data.js лишається незмінним.
 */
const LOCALE = 'uk-UA';
/* ---------- Пошук і фільтри ---------- */
/** Рядок для порівняння: без пробілів по краях і в нижньому регістрі за правилами мови. */
export function normalize(text) {
    return String(text).trim().toLocaleLowerCase(LOCALE);
}
/** Чи містить назва, короткий або повний опис уже нормалізований запит. */
function containsNeedle(item, needle) {
    return [item.title, item.summary, item.description]
        .some((field) => normalize(field).includes(needle));
}
/** Чи підходить товар під запит. Порожній запит - без обмежень. */
export function matchesQuery(item, query) {
    const needle = normalize(query);
    return needle === '' || containsNeedle(item, needle);
}
/** Товари, що відповідають пошуковому запиту (запит нормалізується один раз). */
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items.slice();
    }
    return items.filter((item) => containsNeedle(item, needle));
}
/** Товари обраної категорії; 'all' - усі категорії. */
export function filterByCategory(items, category) {
    if (category === 'all') {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
/** Лише товари в наявності, якщо onlyInStock; інакше всі. */
export function filterByAvailability(items, onlyInStock) {
    return onlyInStock ? items.filter((item) => item.inStock) : items.slice();
}
/* ---------- Сортування ---------- */
// Колатор створюється один раз: функція порівняння викликається під час
// сортування багато разів, а створення колатора відносно дороге
const collator = new Intl.Collator(LOCALE);
/** За назвою за правилами української абетки (Г, Ґ, Д; Е, Є, Ж; І, Ї). */
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
/** За ціною за зростанням: від'ємне число - a раніше, додатне - пізніше. */
export function compareByPriceAsc(a, b) {
    return a.price - b.price;
}
/** Спочатку нові: дати РРРР-ММ-ДД порівнюються як рядки, аргументи переставлено. */
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': (a, b) => compareByPriceAsc(b, a),
    'date-desc': compareByDateDesc,
};
/** Допустимі ключі сортування (значення <option> у формі). */
export const SORT_KEYS = Object.keys(COMPARATORS);
/** Функція порівняння за ключем; невідомий ключ - сортування за назвою. */
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
/**
 * Відібрані й упорядковані товари за станом фільтрів. Спершу відкидаємо
 * зайве, потім сортуємо менший масив. Повертає новий масив; toSorted
 * не змінює вихідний (на відміну від sort).
 */
export function applyFilters(items, state) {
    const found = filterByQuery(items, state.query);
    const inCategory = filterByCategory(found, state.category);
    const available = filterByAvailability(inCategory, state.inStock);
    return available.toSorted(getComparator(state.sort));
}
/* ---------- Статистика ---------- */
/**
 * Статистика за один прохід reduce: кількість, середня, найнижча й
 * найвища ціна, кількість у наявності. Для порожнього масиву середнє,
 * мінімум і максимум - null (а не NaN чи нескінченності): граничний
 * випадок обробляє функція обчислення, а не код відображення.
 */
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.price,
        min: Math.min(result.min, item.price),
        max: Math.max(result.max, item.price),
        inStock: result.inStock + (item.inStock ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        inStock: acc.inStock,
    };
}
/**
 * Кількість товарів у кожній категорії. Початкове значення акумулятора -
 * усі категорії з нулями, тож категорія без товарів теж є в результаті (0).
 */
export function countByCategory(items, categories) {
    const initial = Object.fromEntries(categories.map((code) => [code, 0]));
    return items.reduce((counts, item) => ({
        ...counts,
        [item.category]: (counts[item.category] ?? 0) + 1,
    }), initial);
}
//# sourceMappingURL=collection.js.map