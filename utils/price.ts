export function parseCurrency(value: string): number | null {
    const cleaned = value
        .replace(/[^0-9,.-]/g, '')
        .replace(/\s+/g, '')
        .trim();

    if (!cleaned) {
        return null;
    }

    const hasComma = cleaned.includes(',');
    const hasDot = cleaned.includes('.');

    let normalized = cleaned;

    if (hasComma && hasDot) {
        if (cleaned.indexOf(',') < cleaned.indexOf('.')) {
            normalized = cleaned.replace(/,/g, '');
        } else {
            normalized = cleaned.replace(/\./g, '').replace(',', '.');
        }
    } else if (hasComma) {
        normalized = cleaned.replace(',', '.');
    }

    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : null;
}
