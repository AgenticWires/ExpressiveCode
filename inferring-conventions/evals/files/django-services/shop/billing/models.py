from django.db import models

class BillingItem(models.Model):
    name = models.CharField(max_length=100)
    amount = models.IntegerField(default=0)
