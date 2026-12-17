/**
 * Стан фільтрів каталогу. Ключі об'єкта стану збігаються з атрибутами
 * name полів форми #filters-form: query, category, inStock, sort.
 */
import { SORT_KEYS } from './collection.js';
import { CATEGORY_CODES, formatCategory } from './format.js';
/** Початковий стан - збігається з початковими значеннями полів у розмітці. */
export const DEFAULT_STATE = Object.freeze({ query: '', category: 'all', inStock: false, sort: 'title-asc' });
const MAX_QUERY_LENGTH = 100;
function isValidCategory(value) {
    return value === 'all' || CATEGORY_CODES.includes(value);
}
/** Стан з полів форми (FormData). */
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        inStock: data.get('inStock') === 'true',
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
    };
}
/**
 * Стан з рядка запиту адреси. Адреса - дані від користувача, тому кожне
 * значення перевіряється: недопустиме замінюється значенням за замовчуванням.
 */
export function parseFilterState(search) {
    const params = new URLSearchParams(search);
    const category = params.get('category') ?? DEFAULT_STATE.category;
    const sort = params.get('sort') ?? DEFAULT_STATE.sort;
    return {
        query: (params.get('query') ?? DEFAULT_STATE.query).slice(0, MAX_QUERY_LENGTH),
        category: isValidCategory(category) ? category : DEFAULT_STATE.category,
        inStock: params.get('inStock') === 'true',
        sort: SORT_KEYS.includes(sort) ? sort : DEFAULT_STATE.sort,
    };
}
/** Адреса сторінки зі станом у параметрах; значення за замовчуванням не записуються. */
export function buildFilterUrl(state, href) {
    const url = new URL(href);
    const params = new URLSearchParams();
    if (state.query.trim() !== '') {
        params.set('query', state.query.trim());
    }
    if (state.category !== DEFAULT_STATE.category) {
        params.set('category', state.category);
    }
    if (state.inStock) {
        params.set('inStock', 'true');
    }
    if (state.sort !== DEFAULT_STATE.sort) {
        params.set('sort', state.sort);
    }
    url.search = params.toString();
    return url.href;
}
/** Значення полів форми за станом (під час завантаження сторінки з адреси). */
export function writeFilterState(form, state) {
    form.elements.query.value = state.query;
    form.elements.category.value = state.category;
    form.elements.inStock.checked = state.inStock;
    form.elements.sort.value = state.sort;
}
/** Текст порожнього стану з умовами, за якими нічого не знайдено. */
export function describeEmptyResult(state) {
    const conditions = [];
    if (state.query.trim() !== '') {
        conditions.push(`за запитом «${state.query.trim()}»`);
    }
    if (state.category !== 'all') {
        conditions.push(`у категорії «${formatCategory(state.category)}»`);
    }
    if (state.inStock) {
        conditions.push('серед товарів у наявності');
    }
    const text = `${conditions.join(' ')} нічого не знайдено.`.trim();
    return text.charAt(0).toLocaleUpperCase('uk-UA') + text.slice(1);
}
//# sourceMappingURL=filters.js.map