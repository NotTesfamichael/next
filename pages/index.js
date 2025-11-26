import Head from 'next/head';

export default function Home() {
  const buildMessage =
    process.env.NEXT_PUBLIC_BUILD_MESSAGE || 'Set NEXT_PUBLIC_BUILD_MESSAGE to see it here.';

  return (
    <>
      <Head>
        <title>Azure DevOps Variable Demo</title>
        <meta name="description" content="Simple Next.js app for testing pipeline variables." />
      </Head>
      <main className="container">
        <h1>Next.js + Azure DevOps Variables</h1>
        <p>
          This page reads the <code>NEXT_PUBLIC_BUILD_MESSAGE</code> environment variable at build
          time so you can prove variables from Azure Pipelines are flowing into a Next.js app.
        </p>
        <section className="card">
          <p className="label">Current Value:</p>
          <p className="value">{buildMessage}</p>
        </section>
        <p>
          Update the variable in your pipeline or <code>.env.local</code> file, rebuild, and refresh
          the page to see a different value.
        </p>
      </main>
    </>
  );
}
