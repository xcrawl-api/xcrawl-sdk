"""
XCrawl SDK methods.
"""

from .job import get_job_result, wait_for_job
from .scrape import scrape
from .search import search
from .balance import get_balance
from .map import map_site
from .crawl import crawl, get_crawl_status

__all__ = [
    'scrape',
    'get_job_result',
    'wait_for_job',
    'search',
    'get_balance',
    'map_site',
    'crawl',
    'get_crawl_status'
]
