/**
 * Перевірка й показ помилок форми. Поле спершу перевіряється вбудованим
 * станом validity (Constraint Validation API), потім власними правилами.
 * Помилка правила записується через setCustomValidity, тож form.checkValidity()
 * і :user-invalid узгоджені з показаним текстом. Перед кожною перевіркою
 * власне повідомлення очищується, інакше поле лишалося б некоректним назавжди.
 */
import { getNativeMessage } from './messages.js';
/** Усі елементи групи з тим самим name (перемикачі, група прапорців) або саме поле. */
export function getGroupMembers(field) {
    const control = field.form?.elements.namedItem(field.name);
    return typeof RadioNodeList !== 'undefined' && control instanceof RadioNodeList ? [...control] : [field];
}
function isGroup(field) {
    return getGroupMembers(field).length > 1;
}
/**
 * Елемент для тексту помилки: біля групи (fieldset) або під полем (id поля + '-error').
 * Поле без власних правил і обмежень (прапорець «Є в наявності») його не має - null.
 */
export function getErrorElement(field) {
    if (isGroup(field)) {
        return field.closest('fieldset').querySelector('.form__error');
    }
    return field.ownerDocument.getElementById(`${field.id}-error`);
}
/** Підпис поля для зведення: текст <label> або <legend> групи. */
export function getFieldLabel(field) {
    const text = isGroup(field)
        ? field.closest('fieldset').querySelector('legend').textContent
        : field.labels[0]?.textContent ?? field.name;
    return text.replace(/\s*\(обов'язково\)\s*$/, '').trim();
}
/** Поля, які перевіряються: по одному на поле чи групу, без прихованих полів і кнопок. */
export function getValidatableFields(form) {
    const seen = new Set();
    return [...form.elements].filter((element) => {
        const isControl = ['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName);
        if (!isControl || element.type === 'hidden' || element.disabled || element.name === '' || seen.has(element.name)) {
            return false;
        }
        seen.add(element.name);
        return true;
    });
}
/** Значення поля для власних правил: для групи прапорців - масив позначених значень. */
function getRuleValue(field) {
    const members = getGroupMembers(field);
    if (members.length > 1 && field.type === 'checkbox') {
        return members.filter((member) => member.checked).map((member) => member.value);
    }
    return field.value;
}
/**
 * Перевіряє поле й повертає текст першої помилки або ''. Нічого не показує:
 * лише встановлює стан validity (setCustomValidity) для власних правил.
 */
export function validateField(field, rules, context) {
    const members = getGroupMembers(field);
    members.forEach((member) => member.setCustomValidity(''));
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const ruleContext = { ...context, constraints: { minLength: field.minLength, maxLength: field.maxLength } };
    for (const rule of rules[field.name] ?? []) {
        const message = rule(getRuleValue(field), ruleContext);
        if (message !== '') {
            members[0].setCustomValidity(message);
            return message;
        }
    }
    return '';
}
/** Показ помилки: текст через textContent і aria-invalid="true" на полі чи кожному елементі групи. */
export function showFieldError(field, message) {
    const errorElement = getErrorElement(field);
    if (errorElement !== null) {
        errorElement.textContent = message;
    }
    getGroupMembers(field).forEach((member) => member.setAttribute('aria-invalid', 'true'));
}
/** Зняття помилки: очищений текст і прибрана позначка aria-invalid. */
export function clearFieldError(field) {
    const errorElement = getErrorElement(field);
    if (errorElement !== null) {
        errorElement.textContent = '';
    }
    getGroupMembers(field).forEach((member) => member.removeAttribute('aria-invalid'));
}
/** Чи вже показано помилку для поля (для принципу «швидко зняти»). */
export function hasShownError(field) {
    return field.getAttribute('aria-invalid') === 'true';
}
/** Перевіряє поле й одразу показує або знімає помилку. */
export function checkField(field, rules, context) {
    const message = validateField(field, rules, context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
/** Повна перевірка під час надсилання: показує всі помилки, повертає їх список. */
export function validateForm(form, rules, context) {
    return getValidatableFields(form)
        .map((field) => ({ field, message: checkField(field, rules, context) }))
        .filter((result) => result.message !== '');
}
/** Знімає всі показані помилки (після скидання форми). */
export function clearFormErrors(form) {
    getValidatableFields(form).forEach(clearFieldError);
}
/**
 * Зведення помилок перед формою: заголовок з кількістю й посилання на поля.
 * Порожній список ховає зведення.
 */
export function renderErrorSummary(summary, errors) {
    if (errors.length === 0) {
        summary.hidden = true;
        summary.replaceChildren();
        return;
    }
    const title = document.createElement('h2');
    title.className = 'error-summary__title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    list.append(...errors.map(({ field, message }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${getGroupMembers(field)[0].id}`;
        link.textContent = `${getFieldLabel(field)}: ${message}`;
        item.append(link);
        return item;
    }));
    summary.replaceChildren(title, list);
    summary.hidden = false;
}
/**
 * Посилання зведення переводять фокус на поле (перехід за якорем лише
 * прокручує сторінку). Реєструється один раз на елементі зведення.
 */
export function connectErrorSummary(summary) {
    summary.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (link === null) {
            return;
        }
        const target = summary.ownerDocument.getElementById(link.hash.slice(1));
        if (target !== null) {
            event.preventDefault();
            target.focus();
            target.scrollIntoView({ block: 'center' });
        }
    });
}
/** Перемикачі, прапорці, списки й файли перевіряються за подією change. */
function isChoiceControl(field) {
    return ['radio', 'checkbox', 'file'].includes(field.type) || field.tagName === 'SELECT';
}
function isValidatable(field) {
    return ['INPUT', 'SELECT', 'TEXTAREA'].includes(field.tagName) && field.type !== 'hidden' && field.name !== '';
}
/**
 * Перевірка під час роботи з формою - «пізно повідомити, швидко зняти»:
 * - input: поле без показаної помилки не перевіряється; з показаною -
 *   перевіряється на кожен символ, і помилка зникає, щойно значення коректне;
 * - focusout (blur не спливає): текстове поле перевіряється й показує помилку;
 * - change: перемикачі, прапорці, списки й файли - одразу після вибору;
 * - після зміни поля повторно перевіряються залежні поля, якщо на них уже є помилка.
 * Обробники реєструються на формі й визначають поле через event.target.
 * getContext викликається під час кожної перевірки, тож значення інших полів свіжі.
 */
export function connectLiveValidation(form, { rules, dependencies = {}, getContext }) {
    const recheckDependents = (field) => {
        for (const name of dependencies[field.name] ?? []) {
            const dependent = form.elements.namedItem(name);
            if (dependent !== null && hasShownError(dependent)) {
                checkField(dependent, rules, getContext());
            }
        }
    };
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!isValidatable(field) || isChoiceControl(field)) {
            return;
        }
        if (hasShownError(field)) {
            checkField(field, rules, getContext());
        }
        recheckDependents(field);
    });
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (isValidatable(field) && !isChoiceControl(field)) {
            checkField(field, rules, getContext());
        }
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (!isValidatable(field) || !isChoiceControl(field)) {
            return;
        }
        checkField(getGroupMembers(field)[0], rules, getContext());
        recheckDependents(field);
    });
}
//# sourceMappingURL=form-validation.js.map