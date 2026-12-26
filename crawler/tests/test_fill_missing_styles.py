"""Rules that decide which artist and style fill_missing_styles.py writes."""
from fill_missing_styles import artist_from_byline, common_styles, pick_tags

VOCAB = {"hip hop": "hip-hop", "rock": "rock", "jazz": "jazz", "soul": "soul"}


def byline(name, role="artist"):
    return [{"name": name, "roleType": role}]


def test_catalogue_spelling_wins():
    assert artist_from_byline(byline("KISS"), {"kiss": "Kiss"}) == "Kiss"


def test_only_the_artist_role_counts():
    assert artist_from_byline(byline("Jair de Taumaturgo", "contributor"), {}) is None


def test_placeholders_and_compilations():
    assert artist_from_byline(byline("Genérico"), {}) is None
    assert artist_from_byline(byline("Vários"), {}) == "Various Artists"
    assert artist_from_byline(byline("Diversos"), {}) == "Various Artists"


def test_source_order_is_mb_then_artist_then_amazon():
    assert pick_tags("jazz", ["Rock"], ["soul"], VOCAB) == (["jazz"], "mb")
    assert pick_tags(None, ["Rock"], ["soul"], VOCAB) == (["soul"], "artist")
    assert pick_tags(None, ["Vinil", "Rock"], [], VOCAB) == (["rock"], "amazon")


def test_tags_use_the_site_spelling_and_unknown_ones_are_dropped():
    assert pick_tags("hip hop, zydeco", [], [], VOCAB) == (["hip-hop"], "mb")
    assert pick_tags("zydeco", ["Ketchup, Mostarda e Condimentos"], [], VOCAB) == ([], None)


def test_artist_style_needs_two_records_and_a_majority():
    assert common_styles(["rock"]) == []
    assert common_styles(["rock, jazz", "rock, soul", "rock"]) == ["rock"]
    assert common_styles(["funk", "black metal"]) == []
