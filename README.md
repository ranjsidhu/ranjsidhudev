This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Contact form email

The contact form sends through AWS SES v2. Every environment needs `AWS_REGION`, `SENDER_EMAIL` and `ADMIN_DESTINATION_EMAIL`.

AWS credentials come from [Vercel OIDC](https://vercel.com/docs/oidc/aws), so no AWS keys are stored. Set `AWS_ROLE_ARN` to the role for the environment:

- Vercel production: `ranjsidhudev-oidc-vercel-prod`, set for the Production environment only.
- Local `.env`: `ranjsidhudev-oidc-vercel-dev`. Sign in with `vercel login` and link the project with `vercel link` first.

Each role only trusts its own environment. Preview deployments have no role, so the contact form can't send email there. Outside Vercel, leave `AWS_ROLE_ARN` unset to use the AWS SDK's default credential chain, such as an ECS task role.

Both roles need the `ranjsidhudev-ses-send` policy. It allows only `ses:SendEmail` through SES API v2, on the ranjsidhu.dev identity, from `SENDER_EMAIL`, to `ADMIN_DESTINATION_EMAIL`.

If you change `SENDER_EMAIL` or `ADMIN_DESTINATION_EMAIL`, update the policy in IAM too. Otherwise every send fails with `AccessDenied`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
