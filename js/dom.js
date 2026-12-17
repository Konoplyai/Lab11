/**
 * Допоміжні функції роботи з DOM для точок входу сторінок.
 */
/**
 * Повертає обов'язковий елемент або одразу кидає помилку з назвою
 * селектора: краще побачити зрозуміле повідомлення в консолі, ніж
 * мовчки отримати порожню сторінку.
 */
export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map