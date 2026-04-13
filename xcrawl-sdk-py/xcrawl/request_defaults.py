"""
Request defaults shared across XCrawl SDK methods.
"""

from typing import Dict, Optional, TypeVar


T = TypeVar('T', bound=Dict)

DEFAULT_PROXY_LOCATION = 'US'


def with_default_proxy_location(options: Optional[T] = None) -> Dict:
    proxy = {
        'location': DEFAULT_PROXY_LOCATION,
        **((options or {}).get('proxy') or {})
    }

    if not options:
        return {'proxy': proxy}

    return {
        **options,
        'proxy': proxy,
    }
