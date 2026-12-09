from django.db import transaction
from .models import BillingItem


@transaction.atomic
def create_item(*, name: str, amount: int) -> BillingItem:
    return BillingItem.objects.create(name=name, amount=amount)


@transaction.atomic
def rename_item(*, item: BillingItem, name: str) -> BillingItem:
    item.name = name
    item.save(update_fields=["name"])
    return item


def archive_item(*, item: BillingItem) -> None:
    item.delete()
