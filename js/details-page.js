/**
 * Точка входу сторінки деталей: читає id з адреси, знаходить елементи
 * й викликає функції модуля details.js.
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { buildPageTitle, renderProduct, updateBreadcrumbs } from './details.js';
const root = requireElement('#product-root');
const productTemplate = requireElement('#product-template');
const notFoundTemplate = requireElement('#not-found-template');
const breadcrumbs = requireElement('.breadcrumbs__list');
const rawId = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(products, rawId);
const product = result.status === 'found' ? result.item : null;
renderProduct(product, root, productTemplate, notFoundTemplate);
updateBreadcrumbs(breadcrumbs, product, window.location.href);
document.title = buildPageTitle(product?.title ?? null);
//# sourceMappingURL=details-page.js.map