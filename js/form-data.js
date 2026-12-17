/**
 * Дані форми: зчитування значень для залежних правил, перетворення
 * на об'єкт моделі й заповнення форми даними товару.
 */
import { normalizeText } from './validators.js';
/** Поточні значення полів: одиночний прапорець - boolean, група прапорців - масив. */
export function readFormValues(form) {
    const values = {};
    for (const element of form.elements) {
        if (!element.name || element.type === 'submit' || element.type === 'reset' || element.type === 'button') {
            continue;
        }
        const group = form.elements.namedItem(element.name);
        const isGroup = typeof RadioNodeList !== 'undefined' && group instanceof RadioNodeList;
        if (element.type === 'checkbox' && isGroup) {
            values[element.name] = [...group].filter((box) => box.checked).map((box) => box.value);
        }
        else if (element.type === 'checkbox') {
            values[element.name] = element.checked;
        }
        else if (element.type === 'radio') {
            values[element.name] = group.value;
        }
        else if (element.type !== 'file') {
            values[element.name] = element.value;
        }
    }
    return values;
}
/* ---------- Перетворення даних форми на об'єкт моделі (чисті функції) ---------- */
/** Число або null для порожнього необов'язкового поля (а не 0). */
export function toNumberOrNull(value) {
    const text = String(value ?? '').trim();
    return text === '' ? null : Number(text);
}
/** Нормалізований текст або null для порожнього необов'язкового поля. */
export function textOrNull(value) {
    const text = normalizeText(value ?? '');
    return text === '' ? null : text;
}
/** Назва файлу зображення в даних: 'Мій Гарбуз.JPG' → 'image-new', 'pumpkin seeds.webp' → 'pumpkin-seeds'. */
export function imageNameFromFile(fileName) {
    const base = String(fileName).replace(/\.[^.]+$/, '').toLowerCase();
    const slug = base.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return slug === '' ? 'image-new' : slug;
}
/**
 * FormData → об'єкт за словником моделі (docs/model.md): текст обрізаний,
 * кілька пробілів - один; числа - Number; порожні необов'язкові - null;
 * невідмічений прапорець не потрапляє в FormData, тож inStock = has().
 * id та image визначає той, хто викликає (у ЛР 15 id призначить сервер).
 */
export function formDataToItem(formData, { id, image }) {
    const text = (name) => normalizeText(formData.get(name) ?? '');
    return {
        id,
        title: text('title'),
        sku: text('sku'),
        category: String(formData.get('category') ?? ''),
        price: toNumberOrNull(formData.get('price')),
        oldPrice: toNumberOrNull(formData.get('oldPrice')),
        priceUnit: textOrNull(formData.get('priceUnit')),
        stock: toNumberOrNull(formData.get('stock')),
        addedAt: String(formData.get('addedAt') ?? ''),
        image,
        imageAlt: text('imageAlt'),
        summary: text('summary'),
        description: text('description'),
        inStock: formData.has('inStock'),
        seasons: formData.getAll('seasons').map(String),
        specs: [],
        packages: [],
    };
}
/* ---------- Заповнення форми даними товару ---------- */
const FORM_FIELDS = ['id', 'title', 'sku', 'category', 'price', 'oldPrice', 'stock', 'addedAt',
    'imageAlt', 'summary', 'priceUnit', 'description', 'inStock', 'seasons'];
/**
 * Встановлює властивості полів (не атрибути): поточні значення змінюються,
 * а кнопка reset повернула б значення з атрибутів, тобто порожню форму.
 */
export function fillForm(form, item) {
    for (const name of FORM_FIELDS) {
        const control = form.elements.namedItem(name);
        if (control === null) {
            continue;
        }
        const value = item[name];
        if (typeof RadioNodeList !== 'undefined' && control instanceof RadioNodeList) {
            const selected = Array.isArray(value) ? value : [value];
            [...control].forEach((box) => { box.checked = selected.includes(box.value); });
        }
        else if (control.type === 'checkbox') {
            control.checked = Boolean(value);
        }
        else {
            control.value = value === null || value === undefined ? '' : String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map