This is a Next.js-based HR document automation app.

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Google Sheets Setup

The app can use Google Sheets as the employee source of truth.

1. Copy `.env.example` to `.env.local`
2. Create a Google Cloud service account with Sheets API access
3. Put the service account email and private key into `.env.local`
4. Share your sheet with the service account email as an editor
5. Keep the worksheet name as `Sheet1`, or change `GOOGLE_SHEETS_SHEET_NAME`

If Google Sheets credentials are not configured, the app falls back to `data/employees.xlsx`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
