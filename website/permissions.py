"""Permission decorators.

For now these are placeholders that let every request through. Wire real checks into the
body of `permission_required` later (e.g. request.user.has_perm(perm)) without touching views.
"""
from functools import wraps


def permission_required(perm=None):
    """Decorator factory: @permission_required('website.view_x'). Currently a no-op that passes."""
    def decorator(view):
        @wraps(view)
        def wrapper(request, *args, **kwargs):
            # TODO: enforce `perm` here. Passing for now.
            return view(request, *args, **kwargs)
        return wrapper
    return decorator
