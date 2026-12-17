/**
 * Точка входу сторінки адміністрування: форма додавання товару.
 * Знаходить елементи, формує контекст валідації, реєструє обробники
 * й викликає функції інших модулів.
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { PRODUCT_DEPENDENCIES, PRODUCT_RULES } from './validators.js';
import { clearFormErrors, connectErrorSummary, connectLiveValidation, renderErrorSummary, validateForm, } from './form-validation.js';
import { formDataToItem, imageNameFromFile, readFormValues } from './form-data.js';
import { hidePreview, renderPreview } from './preview.js';
import { todayIso } from './dates.js';
const form = requireElement('#product-form');
const summary = requireElement('#product-form-errors');
const status = requireElement('#product-form-status');
const preview = requireElement('#product-form-preview');
const template = requireElement('#product-card-template');
// Скрипт бере показ помилок на себе; без скрипта працює вбудована валідація
form.noValidate = true;
form.classList.add('form--enhanced');
connectErrorSummary(summary);
function buildContext() {
    return { items: products, currentId: null, today: todayIso(new Date()), values: readFormValues(form) };
}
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
    // Новий id - наступний після найбільшого; масив products не змінюється
    const item = formDataToItem(formData, {
        id: Math.max(...products.map((product) => product.id)) + 1,
        image: imageNameFromFile(file.name),
    });
    if (imageUrl !== null) {
        URL.revokeObjectURL(imageUrl);
    }
    imageUrl = URL.createObjectURL(file);
    renderPreview(preview, item, template, window.location.href, imageUrl);
    status.textContent = `Товар «${item.title}» перевірено. Нижче - картка й дані, які в ЛР 15 буде надіслано на сервер.`;
});
form.addEventListener('reset', () => {
    clearFormErrors(form);
    renderErrorSummary(summary, []);
    hidePreview(preview);
    status.textContent = '';
});
//# sourceMappingURL=admin-page.js.map