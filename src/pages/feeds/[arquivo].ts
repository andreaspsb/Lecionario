import type { APIRoute } from 'astro';
import { getIntegrationSource } from '../../lib/integrationSource';

export async function getStaticPaths() {
  const source = await getIntegrationSource();
  return source.files.map((file) => ({ params: { arquivo: file.filename }, props: file }));
}

export const GET: APIRoute = ({ props }) => new Response(props.body, {
  headers: { 'Content-Type': `${props.type}; charset=utf-8` },
});
