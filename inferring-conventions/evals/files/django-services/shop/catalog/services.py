from django.db import transaction
from .models import CatalogItem


@transaction.atomic
def create_item(*, name: str, amount: int) -> CatalogItem:
    return CatalogItem.objects.create(name=name, amount=amount)


@transaction.atomic
def rename_item(*, item: CatalogItem, name: str) -> CatalogItem:
    item.name = name
    item.save(update_fields=["name"])
    return item


def archive_item(*, item: CatalogItem) -> None:
    item.delete()
