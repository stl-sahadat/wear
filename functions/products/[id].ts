import seedJson from "../../data/seed.json";

interface PagesAssetsContext {
  request: Request;
  env: {
    ASSETS: {
      fetch(request: Request | string): Promise<Response>;
    };
  };
}

export async function onRequestGet(context: PagesAssetsContext): Promise<Response> {
  const assetResponse = await context.env.ASSETS.fetch(context.request);
  if (assetResponse.status !== 404) {
    return assetResponse;
  }

  const firstId = seedJson.products?.[0]?._id;
  if (!firstId) {
    return assetResponse;
  }

  const fallbackUrl = new URL(`/products/${encodeURIComponent(firstId)}`, context.request.url);
  const fallbackRes = await context.env.ASSETS.fetch(new Request(fallbackUrl.toString()));
  return new Response(fallbackRes.body, {
    status: fallbackRes.ok ? 200 : fallbackRes.status,
    headers: fallbackRes.headers,
  });
}
