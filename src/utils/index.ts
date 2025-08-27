export function generateSlug(prefix: string, number: number, length: number): string {
    const num = (number + 1).toString().padStart(length, '0')
    return `${prefix}-${num}`;
}

