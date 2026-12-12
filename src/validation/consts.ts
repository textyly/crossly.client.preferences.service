import type { Theme } from '@textyly/crossly-client-preferences-contracts';

export const themes: Record<Theme, true> = { light: true, dark: true, system: true };

export const validationErrors = {
    notAnObject: { error: 'the body must be a JSON object' },
    unknownTheme: { error: 'theme must be light, dark or system' },
};
