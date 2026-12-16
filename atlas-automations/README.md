# Atlas Automations

Atlas Automations is a private dashboard for scheduled work. It runs separately from the public portfolio. This directory is the starting point for maintainers working from the website repository.

## Project map

The links below require access to the [private Atlas Automations repository](https://github.com/Babicean/atlas-automations).

| What to change | Where to start |
| --- | --- |
| Dashboard views and mobile layout | [Interface](https://github.com/Babicean/atlas-automations/tree/main/public) |
| Login checks and the read-only API | [Worker source](https://github.com/Babicean/atlas-automations/tree/main/src) |
| Scheduled work | [Task definitions](https://github.com/Babicean/atlas-automations/tree/main/automations) |
| Website deployment | [Worker configuration](https://github.com/Babicean/atlas-automations/blob/main/wrangler.jsonc) |
| Access controls and rollback | [Security guide](https://github.com/Babicean/atlas-automations/blob/main/SECURITY.md) |

## Local preview

Use Node 24. From the root of this portfolio, check out the private application alongside it so the two Git histories stay separate.

```sh
git clone https://github.com/Babicean/atlas-automations.git ../atlas-automations
cd ../atlas-automations
npm ci
npm test
npm run demo
```

Open [the local demo](http://127.0.0.1:8788). It uses invented records and does not require live credentials.

## Making changes

Keep one copy of the application in the private repository. Changes to its main branch run the tests and build before deployment. Scheduled jobs run independently. When their behaviour changes, review both the template and the saved task, then compare the result.

Keep credentials, account identifiers, private schedules and real records out of this public directory. The portfolio build needs no access to the dashboard or its data.
