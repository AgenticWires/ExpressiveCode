from rest_framework.decorators import api_view
from rest_framework.response import Response
from . import services
from .models import BillingItem
from .serializers import ItemInput


@api_view(["POST"])
def create(request):
    data = ItemInput(data=request.data)
    data.is_valid(raise_exception=True)
    item = services.create_item(**data.validated_data)
    return Response({"id": item.id}, status=201)


@api_view(["POST"])
def rename(request, pk):
    item = BillingItem.objects.get(pk=pk)
    services.rename_item(item=item, name=request.data["name"])
    return Response(status=204)
