/**
 * Панель статистики відібраних товарів: список визначень <dl>, який
 * перебудовується після кожної зміни стану. Обчислення - у collection.js,
 * тут лише відображення; замість null показується прочерк.
 */
import { formatCategory, formatPrice } from './format.js';
const DASH = '—';
function createRow(name, value) {
    const row = document.createElement('div');
    row.className = 'stats__item';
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
    return row;
}
function priceOrDash(value) {
    return value === null ? DASH : formatPrice(value);
}
/** Перелік категорій з кількістю товарів (лише ті, де є товари). */
function createCategoryList(byCategory) {
    const entries = Object.entries(byCategory).filter(([, count]) => count > 0);
    if (entries.length === 0) {
        return DASH;
    }
    const list = document.createElement('ul');
    list.className = 'stats__categories';
    list.append(...entries.map(([code, count]) => {
        const item = document.createElement('li');
        item.textContent = `${formatCategory(code)}: ${count}`;
        return item;
    }));
    return list;
}
/** Перебудовує <dl> статистики за об'єктом calculateStats і countByCategory. */
export function renderStats(list, stats, byCategory) {
    const byCategoryRow = createRow('За категоріями', createCategoryList(byCategory));
    byCategoryRow.classList.add('stats__item--wide');
    list.replaceChildren(createRow('Товарів у вибірці', String(stats.count)), createRow('Середня ціна', priceOrDash(stats.average)), createRow('Найнижча ціна', priceOrDash(stats.min)), createRow('Найвища ціна', priceOrDash(stats.max)), createRow('У наявності', stats.count === 0 ? DASH : `${stats.inStock} з ${stats.count}`), byCategoryRow);
}
//# sourceMappingURL=stats.js.map