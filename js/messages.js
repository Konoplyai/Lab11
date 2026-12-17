/**
 * Повідомлення українською для вбудованих видів помилок (властивості validity).
 * Межі беруться з атрибутів поля (min, max, minLength, maxLength, step),
 * тож повідомлення не розійдеться з обмеженням після зміни розмітки.
 * Особливі тексти поле може задати атрибутами data-missing-message
 * і data-pattern-message.
 */
import { CHAR_FORMS, formatDate, pluralize } from './format.js';
function formatLimit(field, value) {
    return field.type === 'date' ? formatDate(value) : value;
}
function missingMessage(field) {
    if (field.dataset.missingMessage) {
        return field.dataset.missingMessage;
    }
    switch (field.type) {
        case 'radio':
            return 'Оберіть один із варіантів';
        case 'checkbox':
            return 'Позначте це поле';
        case 'file':
            return 'Оберіть файл';
        case 'select-one':
            return 'Оберіть значення зі списку';
        default:
            return 'Заповніть це поле';
    }
}
const MESSAGES = {
    valueMissing: missingMessage,
    badInput: (field) => (field.type === 'date' ? 'Введіть повну дату' : 'Введіть число'),
    typeMismatch: (field) => (field.type === 'email'
        ? 'Введіть адресу пошти у форматі name@example.com'
        : 'Введіть значення у правильному форматі'),
    patternMismatch: (field) => field.dataset.patternMessage ?? 'Значення не відповідає потрібному формату',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} ${pluralize(field.minLength, CHAR_FORMS)} (зараз ${field.value.length})`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} ${pluralize(field.maxLength, CHAR_FORMS)} (зараз ${field.value.length})`,
    rangeUnderflow: (field) => (field.type === 'date'
        ? `Дата має бути не раніше ${formatLimit(field, field.min)}`
        : `Вкажіть значення не менше ${field.min}`),
    rangeOverflow: (field) => (field.type === 'date'
        ? `Дата має бути не пізніше ${formatLimit(field, field.max)}`
        : `Вкажіть значення не більше ${field.max}`),
    stepMismatch: (field) => (field.step === '1' || field.step === ''
        ? 'Вкажіть ціле число'
        : `Вкажіть значення з кроком ${field.step} (не більше ${String(field.step).split('.')[1]?.length ?? 0} знаків після коми)`),
};
/** Повідомлення для першої вбудованої помилки поля або порожній рядок. */
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map