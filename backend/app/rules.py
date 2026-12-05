"""
Business rules for shipping and stock.
Single source of truth — tested in backend/tests/test_rules.py
"""

FREE_SHIPPING_THRESHOLD = 500_000  # VND
FLAT_SHIPPING_FEE = 30_000  # VND


def calc_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal (VND integers)."""
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    return FLAT_SHIPPING_FEE


def calc_total(subtotal: int) -> dict:
    """Return shipping_fee and total for a given subtotal."""
    shipping = calc_shipping(subtotal)
    return {"shipping_fee": shipping, "total": subtotal + shipping}


def check_stock(available: int, requested: int) -> bool:
    """True if requested quantity can be fulfilled."""
    return available >= requested > 0
