# UI Coding Standards

These standards apply to all UI code in this project.

## Components: shadcn/ui only

- **ONLY shadcn/ui components may be used for the UI in this project.**
- **ABSOLUTELY NO custom components may be created.** Every piece of UI must be composed from shadcn/ui components.
- Do not hand-roll replacements for things shadcn/ui already provides (buttons, inputs, cards, dialogs, calendars, popovers, tables, etc.). Do not wrap shadcn/ui components in new project-specific components.
- If a shadcn/ui component is not yet in the project, add it with the CLI instead of writing your own:

  ```bash
  npx shadcn@latest add <component>
  ```

  Added components live in `src/components/ui/` and are the only components in that folder.
- Pages (`page.tsx`) and layouts (`layout.tsx`) should compose shadcn/ui components directly. Layout and spacing are done with Tailwind utility classes on those elements.
- Use the shadcn/ui variants and props (e.g. `variant`, `size`) rather than overriding styles. Use `cn()` from `@/lib/utils` when classes need to be merged.
- Check `components.json` for the project's shadcn configuration (aliases, style, icon library) before adding components.

## Date formatting

All date formatting must use [date-fns](https://date-fns.org/). Do not use `toLocaleDateString`, `Intl.DateTimeFormat`, manual string slicing, or other date libraries.

Dates are displayed with an ordinal day, abbreviated month and full year. Use the `do MMM yyyy` format token:

```ts
import { format } from "date-fns";

format(date, "do MMM yyyy");
```

Examples of the required output:

- 1st Sep 2025
- 2nd Aug 2025
- 3rd Jan 2026
- 4th Jun 2024
