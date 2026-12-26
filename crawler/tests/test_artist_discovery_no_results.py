"""A "Nenhum resultado" page is a real miss, not a soft block.

Misreading it left the same artists at the head of the queue and tripped the
circuit breaker on every run.
"""
import os
import sys
from types import SimpleNamespace

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from artist_discovery import search_artist_pages  # noqa: E402


def _session(html):
    resp = SimpleNamespace(status_code=200, text=html, content=html.encode("utf-8"))
    return SimpleNamespace(get=lambda url, timeout: resp)


def test_no_results_message_is_a_real_miss():
    html = "<html><body><span>Nenhum resultado para</span> NILLOSAN</body></html>"
    assert search_artist_pages(_session(html), "NILLOSAN") == ([], False, False)


def test_empty_page_without_message_is_still_a_soft_block():
    html = "<html><body></body></html>"
    assert search_artist_pages(_session(html), "ACxDC") == ([], False, True)
