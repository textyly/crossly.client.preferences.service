import { expect } from 'chai';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const skipped = new Set(['.git', 'node_modules', 'dist', 'dist-tests']);

function markdownFiles(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
            return skipped.has(entry.name) ? [] : markdownFiles(path);
        }
        return entry.name.endsWith('.md') ? [path] : [];
    });
}

function localLinks(file: string): string[] {
    return Array.from(readFileSync(file, 'utf8').matchAll(/\]\(([^)\s]+)\)/g), (match) => match[1])
        .filter((link) => !/^([a-z]+:|#)/i.test(link))
        .map((link) => link.split('#')[0]);
}

describe('documentation', () => {
    it('every local link in a Markdown file points to something that exists', () => {
        const files = markdownFiles('.');
        const broken = files.flatMap((file) =>
            localLinks(file)
                .filter((link) => !existsSync(join(dirname(file), link)))
                .map((link) => `${file} -> ${link}`),
        );

        expect(files).to.include('README.md');
        expect(broken).to.deep.equal([]);
    });
});
