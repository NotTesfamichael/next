# Simple Next.js Azure Pipelines demo

Tiny Next.js site that reads a single environment variable so you can prove Azure DevOps pipeline variables reach your app.

## Getting started

```bash
npm install
npm run dev
```

Create a `.env.local` file to test locally:

```
NEXT_PUBLIC_BUILD_MESSAGE=Hello from local dev
```

The value is baked into the build. Run `npm run build && npm start` after changing it to match your pipeline workflow.

## Example `azure-pipelines.yml`

```yaml
trigger:
- main

pool:
  vmImage: ubuntu-latest

variables:
  # pipeline variable you can override in the UI or variable groups
  BuildMessage: Hello from Azure Pipelines

steps:
- task: NodeTool@0
  inputs:
    versionSpec: '20.x'
  displayName: Install Node.js

- script: npm ci
  displayName: Install dependencies

- script: npm run build
  displayName: Build Next.js app
  env:
    NEXT_PUBLIC_BUILD_MESSAGE: $(BuildMessage)

- script: npm run start -- --hostname 0.0.0.0 --port 3000
  displayName: Start server (for smoke tests)
  env:
    NEXT_PUBLIC_BUILD_MESSAGE: $(BuildMessage)
  condition: and(succeeded(), eq(variables['RunServer'], 'true'))
```

Set the `BuildMessage` variable in the pipeline UI or link it to a variable group/secret. Because it is prefixed with `NEXT_PUBLIC_`, Next.js exposes it to the browser so you can immediately confirm that Azure DevOps supplied the value.

### Defining the variable in Azure DevOps

1. Open your pipeline in Azure DevOps → click **Variables**.  
2. Add `BuildMessage` with the value you want rendered in the app (mark it secret if the value is sensitive).  
3. Save/queue the run. The pipeline injects that value into `NEXT_PUBLIC_BUILD_MESSAGE`, so `pages/index.js` picks it up at build time.  
4. Whenever you update the variable in Azure DevOps, rerun the pipeline to bake the new message into the site.

## Fetching from a REST API using pipeline variables

This demo also fetches JSON from an external API on the server and renders it on the page. Configure these variables in Azure DevOps (pipeline variables or a variable group):

- `ApiUrl`: The full URL to request (e.g., `https://jsonplaceholder.typicode.com/todos/1`).
- `ApiKey` (optional, secret): If provided, it is sent as `Authorization: Bearer <ApiKey>`.

The pipeline maps these to environment variables for the build and the `next start` smoke test:

```yaml
env:
  NEXT_PUBLIC_BUILD_MESSAGE: $(BuildMessage)
  API_URL: $(ApiUrl)
  API_KEY: $(ApiKey)
```

At runtime, `pages/index.js` performs the request in `getServerSideProps` using `API_URL` and `API_KEY`. Secrets stay on the server and are not exposed to the browser.
