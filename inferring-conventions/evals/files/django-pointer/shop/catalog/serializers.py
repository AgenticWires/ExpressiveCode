from rest_framework import serializers


class ItemInput(serializers.Serializer):
    name = serializers.CharField(max_length=100)
    amount = serializers.IntegerField(min_value=0)
