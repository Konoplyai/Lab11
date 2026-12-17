/**
 * Відкладений виклик: callback виконується, лише коли між викликами
 * минуло delayMs мілісекунд. timerId живе в замиканні повернутої функції,
 * тож кожен новий виклик скасовує попередній таймер і запускає новий.
 */
export function debounce(callback, delayMs) {
    let timerId = null;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delayMs);
    };
}
//# sourceMappingURL=debounce.js.map