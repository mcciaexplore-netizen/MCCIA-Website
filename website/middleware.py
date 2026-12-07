"""Edge-cache headers so a CDN / load balancer (Vercel edge, nginx, Cloudflare) can serve repeat
visits without touching Django. Only anonymous, cookie-free GET/HEAD pages are made cacheable."""
from django.conf import settings


class PublicCacheMiddleware:
    SKIP = ('/admin', '/members', '/signin', '/forgot')

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        ttl = getattr(settings, 'PUBLIC_CACHE_SECONDS', 0)
        if (ttl and request.method in ('GET', 'HEAD') and response.status_code == 200
                and not request.path.startswith(self.SKIP)
                and 'Cache-Control' not in response
                and not response.has_header('Set-Cookie')
                and 'Cookie' not in response.get('Vary', '')):
            # browser 60s; shared caches/CDN serve for ttl and refresh in the background
            response['Cache-Control'] = f'public, max-age=60, s-maxage={ttl}, stale-while-revalidate={ttl * 5}'
        return response
