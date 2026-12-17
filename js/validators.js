/**
 * Власні правила валідації - чисті функції (value, context) → текст помилки
 * або порожній рядок. Не звертаються до DOM і не викликають new Date():
 * сьогоднішня дата, наявні товари й значення інших полів приходять у context.
 *
 * context: {
 *   items      - товари каталогу (для унікальності назви);
 *   currentId  - id товару, що редагується (null для нового);
 *   today      - сьогоднішня дата 'РРРР-ММ-ДД';
 *   values     - поточні значення всіх полів форми (для залежних правил);
 *   constraints - обмеження самого поля з атрибутів (minLength тощо).
 * }
 */
import { normalize } from './collection.js';
import { CHAR_FORMS, pluralize } from './format.js';
/** Текст після нормалізації: без пробілів по краях, кілька пробілів - один. */
export function normalizeText(value) {
    return String(value).trim().replace(/\s+/g, ' ');
}
/** Назва не повторює наявну (з урахуванням регістру й пробілів); товар, що редагується, - не дублікат. */
export function validateTitleUnique(value, context) {
    const needle = normalize(normalizeText(value));
    if (needle === '') {
        return '';
    }
    const duplicate = context.items.some((item) => item.id !== context.currentId && normalize(item.title) === needle);
    return duplicate ? 'Товар з такою назвою вже є в каталозі. Додайте уточнення: сорт, об\'єм чи кількість.' : '';
}
/** Довжина після обрізання пробілів не менша за minlength поля (атрибут рахує й пробіли). */
export function validateTrimmedLength(value, context) {
    const min = context.constraints?.minLength ?? 0;
    const length = normalizeText(value).length;
    if (min <= 0 || String(value) === '') {
        return '';
    }
    return length < min
        ? `Введіть щонайменше ${min} ${pluralize(min, CHAR_FORMS)} без урахування пробілів (зараз ${length})`
        : '';
}
/** Дата надходження не пізніше за сьогодні (сьогодні передається в контексті). */
export function validateNotInFuture(value, context) {
    return value !== '' && value > context.today
        ? 'Дата надходження не може бути в майбутньому'
        : '';
}
/**
 * Залежність «наявність - кількість»: товар «Є в наявності» має бути на
 * складі (кількість більше 0), а товар без позначки - мати кількість 0.
 * Помилку показуємо біля кількості: її користувач і виправляє.
 */
export function validateStockMatchesAvailability(value, context) {
    if (value === '') {
        return '';
    }
    const stock = Number(value);
    const inStock = context.values.inStock === true;
    if (inStock && stock === 0) {
        return 'Товар позначено «Є в наявності», тож кількість на складі має бути більше 0';
    }
    if (!inStock && stock > 0) {
        return `На складі ${stock} шт.: позначте «Є в наявності» або вкажіть кількість 0`;
    }
    return '';
}
/** Залежність «ціна до знижки - ціна»: необов'язкова стара ціна має бути більшою за поточну. */
export function validateOldPriceAbovePrice(value, context) {
    if (value === '' || context.values.price === '') {
        return '';
    }
    return Number(value) <= Number(context.values.price)
        ? 'Ціна до знижки має бути більшою за поточну ціну'
        : '';
}
/** Група прапорців: позначено щонайменше один варіант (value - масив позначених значень). */
export function validateAtLeastOne(value) {
    return Array.isArray(value) && value.length > 0 ? '' : 'Оберіть щонайменше один сезон';
}
/** Правила форми товару за атрибутами name полів (словник моделі docs/model.md). */
export const PRODUCT_RULES = {
    title: [validateTrimmedLength, validateTitleUnique],
    price: [],
    oldPrice: [validateOldPriceAbovePrice],
    stock: [validateStockMatchesAvailability],
    addedAt: [validateNotInFuture],
    imageAlt: [validateTrimmedLength],
    summary: [validateTrimmedLength],
    description: [validateTrimmedLength],
    seasons: [validateAtLeastOne],
};
/** Залежні поля: після зміни ключа повторно перевіряються поля зі списку. */
export const PRODUCT_DEPENDENCIES = {
    inStock: ['stock'],
    price: ['oldPrice'],
};
/** Правила форми відгуку. */
export const REVIEW_RULES = {
    comment: [validateTrimmedLength],
};
//# sourceMappingURL=validators.js.map