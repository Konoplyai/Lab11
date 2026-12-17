/**
 * Точка входу форми відгуку на сторінці деталей. Форму створює
 * details-page.js із шаблону; модулі виконуються в порядку підключення,
 * тож на момент запуску форма вже є. Для стану «позицію не знайдено»
 * форми немає - і перевіряти нічого.
 */
import { REVIEW_RULES } from './validators.js';
import { clearFormErrors, connectErrorSummary, connectLiveValidation, renderErrorSummary, validateForm, } from './form-validation.js';
import { readFormValues } from './form-data.js';
const form = document.querySelector('#review-form');
if (form !== null) {
    const summary = document.querySelector('#review-form-errors');
    const status = document.querySelector('#review-form-status');
    const getContext = () => ({ values: readFormValues(form) });
    form.noValidate = true;
    form.classList.add('form--enhanced');
    connectErrorSummary(summary);
    connectLiveValidation(form, { rules: REVIEW_RULES, getContext });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, REVIEW_RULES, getContext());
        renderErrorSummary(summary, errors);
        if (errors.length > 0) {
            status.textContent = '';
            summary.focus();
            return;
        }
        const name = readFormValues(form).authorName.trim();
        form.reset();
        // Жива область оголосить результат; поля очищено, приховані id лишились
        status.textContent = `Дякуємо${name === '' ? '' : `, ${name}`}! Відгук перевірено й прийнято. Після модерації він з'явиться на сторінці товару.`;
    });
    form.addEventListener('reset', () => {
        clearFormErrors(form);
        renderErrorSummary(summary, []);
        status.textContent = '';
    });
}
//# sourceMappingURL=feedback.js.map