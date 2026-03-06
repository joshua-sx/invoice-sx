# Island Invoice

Offline-first invoicing MVP for the Dutch Caribbean, focused on jurisdiction-aware invoice rules and territory switching.

## Included

- Next.js App Router scaffold
- Tailwind CSS styling
- Dexie-powered local draft persistence
- Territory configs for Sint Maarten, Curaçao, Aruba, Bonaire, Sint Eustatius, and Saba
- Island switcher with tax, currency, entity type, bank, and mandatory-field changes
- Mobile-first invoice editor and live preview

## Local run

```bash
npm install
npm run dev
```

## Next build phases

- Add invoice numbering rules and saved clients
- Add PDF/export and share flows
- Add auth, cloud sync, and team workspaces
- Expand compliance rules from config into validation and invoice rendering policies
