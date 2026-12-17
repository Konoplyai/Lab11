/**
 * Точка входу сторінки редагування: форма заповнюється даними товару
 * за параметром id з адресного рядка (як сторінка деталей у ЛР 8).
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { PRODUCT_DEPENDENCIES, PRODUCT_RULES } from './validators.js';
import { clearFormErrors, connectErrorSummary, connectLiveValidation, renderErrorSummary, validateForm, } from './form-validation.js';
import { fillForm, formDataToItem, imageNameFromFile, readFormValues } from './form-data.js';
import { hidePreview, renderPreview } from './preview.js';
import { todayIso } from './dates.js';
const SITE_NAME = 'Грядка';
const content = requireElement('#edit-content');
const notFound = requireElement('#edit-not-found');
const heading = requireElement('#edit-title');
const breadcrumb = requireElement('.breadcrumbs__current');
const result = lookupItem(products, new URLSearchParams(window.location.search).get('id'));
const product = result.status === 'found' ? result.item : null;
if (product === null) {
    // Товару немає: замість форми - повідомлення з посиланням на адміністрування
    content.hidden = true;
    notFound.hidden = false;
    breadcrumb.textContent = 'Позицію не знайдено';
    document.title = `Позицію не знайдено — ${SITE_NAME}`;
}
else {
    const form = requireElement('#product-edit-form');
    const summary = requireElement('#product-edit-form-errors');
    const status = requireElement('#product-edit-form-status');
    const preview = requireElement('#product-edit-form-preview');
    const template = requireElement('#product-card-template');
    heading.textContent = `Редагування: ${product.title}`;
    breadcrumb.textContent = product.title;
    breadcrumb.href = window.location.href;
    document.title = `Редагування: ${product.title} — ${SITE_NAME}`;
    fillForm(form, product);
    form.noValidate = true;
    form.classList.add('form--enhanced');
    connectErrorSummary(summary);
    // currentId: товар, що редагується, не вважається дублікатом власної назви
    const buildContext = () => ({
        items: products, currentId: product.id, today: todayIso(new Date()), values: readFormValues(form),
    });
    connectLiveValidation(form, { rules: PRODUCT_RULES, dependencies: PRODUCT_DEPENDENCIES, getContext: buildContext });
    let imageUrl = null;
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, PRODUCT_RULES, buildContext());
        renderErrorSummary(summary, errors);
        if (errors.length > 0) {
            status.textContent = '';
            summary.focus();
            return;
        }
        const formData = new FormData(form);
        const file = formData.get('image');
        const hasNewImage = file instanceof File && file.size > 0;
        // Характеристики й фасування у формі не редагуються - беремо з даних товару
        const item = {
            ...formDataToItem(formData, { id: product.id, image: hasNewImage ? imageNameFromFile(file.name) : product.image }),
            specs: product.specs,
            packages: product.packages,
        };
        if (imageUrl !== null) {
            URL.revokeObjectURL(imageUrl);
            imageUrl = null;
        }
        if (hasNewImage) {
            imageUrl = URL.createObjectURL(file);
        }
        renderPreview(preview, item, template, window.location.href, imageUrl);
        status.textContent = `Зміни товару «${item.title}» перевірено. Нижче - картка й дані для збереження.`;
    });
    // «Скасувати зміни» повертає дані товару, а не порожні поля з атрибутів
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, product);
        clearFormErrors(form);
        renderErrorSummary(summary, []);
        hidePreview(preview);
        status.textContent = '';
    });
}
//# sourceMappingURL=admin-edit-page.js.map