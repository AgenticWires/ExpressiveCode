import pytest
from shop.billing import services


@pytest.mark.django_db
def test_create_item():
    item = services.create_item(name="a", amount=1)
    assert item.pk


@pytest.mark.django_db
def test_rename_item():
    item = services.create_item(name="a", amount=1)
    assert services.rename_item(item=item, name="b").name == "b"
