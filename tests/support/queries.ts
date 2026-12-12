export function createDatabase(name: string): string {
    return `CREATE DATABASE ${name}`;
}

export function dropDatabase(name: string): string {
    return `DROP DATABASE ${name} WITH (FORCE)`;
}
