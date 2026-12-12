/**
 * The short domain every agency's LinkTree lives on:
 *   https://<LINKTREE_DOMAIN>/<agency-slug>
 * (joinetra.com/linktree/<agency-slug> keeps working too.)
 *
 * The same domain is set for the SSL certificate in docker-compose.prod.yml
 * (certbot → LINKTREE_DOMAIN). Empty = not set up yet: links stay on joinetra.com.
 */
export const LINKTREE_DOMAIN = 'triptree.link';

/** True when the app is opened on the LinkTree domain (or its www.). */
export function onLinktreeDomain(): boolean {
  if (!LINKTREE_DOMAIN || typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === LINKTREE_DOMAIN || host === `www.${LINKTREE_DOMAIN}`;
}

/** An agency's public LinkTree link. */
export function linktreeUrl(slug: string): string {
  return LINKTREE_DOMAIN ? `https://${LINKTREE_DOMAIN}/${slug}` : `${window.location.origin}/linktree/${slug}`;
}
