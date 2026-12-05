import pytest
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.app.rules import calc_shipping, calc_total, check_stock

# --- Shipping tests ---

def test_shipping_free_at_threshold():
    assert calc_shipping(500_000) == 0

def test_shipping_free_above_threshold():
    assert calc_shipping(1_000_000) == 0

def test_shipping_charged_below_threshold():
    assert calc_shipping(499_999) == 30_000

def test_shipping_charged_zero_subtotal():
    assert calc_shipping(0) == 30_000

def test_total_with_shipping():
    result = calc_total(200_000)
    assert result["shipping_fee"] == 30_000
    assert result["total"] == 230_000

def test_total_free_shipping():
    result = calc_total(600_000)
    assert result["shipping_fee"] == 0
    assert result["total"] == 600_000

# --- Stock tests ---

def test_stock_ok():
    assert check_stock(5, 3) is True

def test_stock_exact():
    assert check_stock(3, 3) is True

def test_stock_insufficient():
    assert check_stock(2, 3) is False

def test_stock_zero_requested():
    assert check_stock(5, 0) is False

def test_stock_zero_available():
    assert check_stock(0, 1) is False
