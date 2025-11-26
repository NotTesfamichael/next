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
