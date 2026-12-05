import pytest
from backend.app.shipping import calculate_shipping, calculate_total, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE


def test_free_shipping_at_threshold():
    assert calculate_shipping(FREE_SHIPPING_THRESHOLD) == 0


def test_free_shipping_above_threshold():
    assert calculate_shipping(1_000_000) == 0


def test_paid_shipping_below_threshold():
    assert calculate_shipping(FREE_SHIPPING_THRESHOLD - 1) == SHIPPING_FEE


def test_paid_shipping_zero():
    assert calculate_shipping(0) == SHIPPING_FEE


def test_total_with_free_shipping():
    fee, total = calculate_total(600_000)
    assert fee == 0
    assert total == 600_000


def test_total_with_paid_shipping():
    fee, total = calculate_total(190_000)
    assert fee == SHIPPING_FEE
    assert total == 190_000 + SHIPPING_FEE
