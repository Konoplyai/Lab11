/**
 * Тимчасові перевірки чистих функцій (ЛР 11). Виконуються в Node.js:
 * npm run checks = tsc && node js/checks.js. console.assert виводить
 * повідомлення лише для хибної умови. Модуль видаляється перед
 * фінальним комітом разом зі скомпільованим js/checks.js.
 */
import { products } from './data.js';
import { CATEGORIES } from './types/product.js';
import type { Product } from './types/product.js';
import type { ValidationContext } from './types/validation.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import { CHAR_FORMS, PRODUCT_FORMS, formatCategory, formatPrice, pluralize } from './format.js';
import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByQuery,
  getComparator,
  lookupItem,
} from './collection.js';
import { debounce } from './debounce.js';
import {
  PRODUCT_RULES,
  validateNotInFuture,
  validateTitleUnique,
  validateTrimmedLength,
} from './validators.js';

let total = 0;
let failed = 0;

function check(condition: boolean, message: string): void {
  total += 1;
  if (!condition) {
    failed += 1;
  }
  console.assert(condition, message);
}

const context: ValidationContext = {
  items: products,
  currentId: null,
  today: '2026-12-16',
  values: {},
  constraints: { minLength: -1, maxLength: -1 },
};

function checkCollection(): void {
  const lower = filterByQuery(products, 'томат');
  check(filterByQuery(products, '  ТОМАТ  ').length === lower.length && lower.length > 0,
    'пошук не залежить від регістру й пробілів по краях');
  check(filterByQuery(products, '').length === products.length, 'порожній запит - усі товари');

  const empty = calculateStats([]);
  check(empty.count === 0 && empty.average === null && empty.min === null && empty.max === null,
    'статистика порожнього масиву - null, а не NaN чи Infinity');

  const counts = countByCategory(products);
  check(counts.greenhouse === 0, 'категорія без товарів (greenhouse) має 0');
  check(CATEGORIES.every((code) => code in counts), 'у підрахунку є кожна категорія');

  const found = lookupItem(products, '3');
  check(found.status === 'found' && found.item.sku === 'IN-0003', 'lookupItem знаходить наявний id');
  const missing = lookupItem(products, 'x9');
  check(missing.status === 'not-found' && missing.id === 'x9', 'lookupItem: неіснуючий id - not-found з тим самим id');
  const absent = lookupItem(products, null);
  check(absent.status === 'not-found' && absent.id === null, 'lookupItem: параметра немає - not-found з id null');

  const byPrice = applyFilters(products, { ...DEFAULT_STATE, sort: 'price-asc' });
  check(byPrice.every((item, index, all) => index === 0 || (all[index - 1]?.price ?? 0) <= item.price),
    'сортування за ціною за зростанням');
  check(products[0]?.id === 1, 'applyFilters не змінює порядок вихідного масиву');
  check(getComparator('price-desc')(cheap(10), cheap(20)) > 0, 'price-desc ставить дорожчий раніше');
}

/** Мінімальний товар для перевірки функцій порівняння. */
function cheap(price: number): Product {
  const first = products[0];
  if (first === undefined) {
    throw new Error('У даних немає товарів');
  }
  return { ...first, price };
}

function checkFormat(): void {
  const forms = [1, 2, 5, 11, 21, 1.5].map((count) => pluralize(count, PRODUCT_FORMS));
  check(forms.join(',') === 'товар,товари,товарів,товарів,товар,товару',
    `pluralize для 1, 2, 5, 11, 21, 1,5: ${forms.join(', ')}`);
  check(pluralize(3, CHAR_FORMS) === 'символи', 'pluralize(3, CHAR_FORMS) - «символи»');

  const labels = CATEGORIES.map(formatCategory);
  check(labels.join('; ') === 'Насіння; Саджанці та цибулини; Ґрунти та добрива; Інструменти; Полив; Теплиці та укриття',
    `підпис кожної категорії: ${labels.join('; ')}`);
  check(formatPrice(35.5).replace(/\s/g, ' ') === '35,5 ₴', 'formatPrice(35.5) - «35,5 ₴»');
}

function checkValidators(): void {
  check(validateTitleUnique('  ґрунт   УНІВЕРСАЛЬНИЙ, 10 л ', context) !== '',
    'назва з іншим регістром і пробілами - дублікат');
  check(validateTitleUnique('Ґрунт універсальний, 10 л', { ...context, currentId: 2 }) === '',
    'товар, що редагується, не дублікат сам себе');
  check(validateNotInFuture('2026-12-17', context) !== '', 'завтрашня дата - у майбутньому');
  check(validateNotInFuture('2026-12-17', { ...context, today: '2026-12-20' }) === '',
    'те саме значення коректне з іншою датою в контексті');
  const withMin = { ...context, constraints: { minLength: 10, maxLength: 80 } };
  check(validateTrimmedLength('   добриво   ', withMin) !== '', 'довжина рахується без пробілів по краях');
  check(PRODUCT_RULES.title.length === 2, 'для назви два власні правила');
}

function checkDebounce(): Promise<void> {
  return new Promise((resolve) => {
    const calls: string[] = [];
    const later = debounce((text: string) => calls.push(text), 20);
    later('г');
    later('гр');
    later('гря');
    setTimeout(() => {
      check(calls.length === 1 && calls[0] === 'гря', 'debounce викликає функцію один раз з останнім аргументом');
      resolve();
    }, 60);
  });
}

async function main(): Promise<void> {
  checkCollection();
  checkFormat();
  checkValidators();
  await checkDebounce();
  console.log(`Перевірок: ${total}, не пройшло: ${failed}`);
}

await main();
