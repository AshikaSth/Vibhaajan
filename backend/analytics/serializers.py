from rest_framework import serializers

class GroupAnalyticsSerializer(serializers.Serializer):
    expense_by_category = serializers.ListField(
        child=serializers.DictField(
            child=serializers.CharField(allow_null=True, required=False)
        )
    )
    member_net_balances = serializers.ListField(
        child=serializers.DictField(
            child=serializers.CharField(allow_null=True, required=False)
        )
    )
    member_paid_owed = serializers.ListField(
        child=serializers.DictField(
            child=serializers.CharField(allow_null=True, required=False)
        )
    )
    expense_timeline = serializers.ListField(
        child=serializers.DictField(
            child=serializers.CharField(allow_null=True, required=False)
        )
    )
    payer_contributions = serializers.ListField(
        child=serializers.DictField(
            child=serializers.CharField(allow_null=True, required=False)
        )
    )

    def validate(self, data):
        # Add any custom validation if needed
        return data