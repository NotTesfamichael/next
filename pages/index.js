import Head from 'next/head';

export default function Home({ buildMessage, apiUrl, apiData, apiError }) {
  return (
    <>
      <Head>
        <title>Azure DevOps Variable + API Demo</title>
        <meta name="description" content="Next.js page showing pipeline vars and API fetch." />
      </Head>
      <main className="container">
        <h1>Next.js + Azure DevOps Variables</h1>

        <section className="card">
          <p className="label">Build Message (env):</p>
          <p className="value">{buildMessage}</p>
        </section>

        <h2>External API Fetch (server-side)</h2>
        <p>
          Source URL: <code>{apiUrl}</code>
        </p>
        <section className="card">
          {apiError ? (
            <>
              <p className="label">Error</p>
              <p className="value">{apiError}</p>
            </>
          ) : (
            <>
              <p className="label">Response JSON</p>
              <pre className="value" style={{ whiteSpace: 'pre-wrap' }}>{
                JSON.stringify(apiData, null, 2)
              }</pre>
            </>
          )}
        </section>

        <p>
          Provide <code>ApiUrl</code> (and optional <code>ApiKey</code>) as pipeline variables to
          control where this page fetches from. The request executes on the server
          (getServerSideProps), so secrets are not exposed to the browser.
        </p>
      </main>
    </>
  );
}

export async function getServerSideProps() {
  // Build-time public message (still shown for reference/testing)
  const buildMessage =
    process.env.NEXT_PUBLIC_BUILD_MESSAGE || 'Set NEXT_PUBLIC_BUILD_MESSAGE to see it here.';

  // Server-side API variables (from Azure DevOps pipeline variables)
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL ||
    'https://jsonplaceholder.typicode.com/todos/1';
  const apiKey = process.env.API_KEY;

  let apiData = null;
  let apiError = null;
  try {
    const headers = {};
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

    const res = await fetch(apiUrl, { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      apiData = await res.json();
    } else {
      apiData = { text: await res.text() };
    }
  } catch (err) {
    apiError = err instanceof Error ? err.message : 'Unknown error fetching API';
  }

  return {
    props: {
      buildMessage,
      apiUrl,
      apiData,
      apiError,
    },
  };
}
