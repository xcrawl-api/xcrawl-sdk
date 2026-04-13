"""
Balance API method implementation.
"""

from typing import TYPE_CHECKING, Any, Dict
from datetime import datetime, timezone

from ..errors import throw_for_bad_response, normalize_requests_error
from ..types import BalanceResponse

if TYPE_CHECKING:
    from ..http_client import HttpClient


def _to_int(value: Any) -> int:
    return int(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else 0


def _to_str(value: Any):
    return value if isinstance(value, str) and value else None


def _to_expire_at_utc(expire_at: int):
    if expire_at <= 0:
        return None
    return datetime.fromtimestamp(expire_at, tz=timezone.utc).isoformat().replace('+00:00', 'Z')


def _map_balance(raw: Dict[str, Any]) -> BalanceResponse:
    expire_at = _to_int(raw.get('expire_at'))
    return {
        'uid': _to_str(raw.get('uid')),
        'username': _to_str(raw.get('username')),
        'credits': _to_int(raw.get('credits')),
        'concurrent': _to_int(raw.get('concurrent')),
        'expire_at': expire_at,
        'expire_at_utc': _to_expire_at_utc(expire_at),
    }


def get_balance(http: 'HttpClient') -> BalanceResponse:
    """
    Get balance information for the current API key.

    Args:
        http: HTTP client instance

    Returns:
        Balance response for the current API key

    Raises:
        XcrawlError: If the request fails
    """
    try:
        res = http.get('/v1/credits/balance')
        if res.status_code != 200:
            throw_for_bad_response(res, 'get balance')

        body = res.json()
        return _map_balance(body if isinstance(body, dict) else {})
    except Exception as err:
        if hasattr(err, 'response'):
            return normalize_requests_error(err, 'get balance')
        raise
