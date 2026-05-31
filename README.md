## Mobile App

A role-based mobile app scaffold exists in [mobile/README.md](mobile/README.md).

- Admin: mobile summary, full management remains on desktop web app.
- Workers: limited features (daily production entry + QR attendance scan).

# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
