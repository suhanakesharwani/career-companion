from rest_framework import serializers
from .models import Role, Topic, Todo


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ["id", "name", "description"]


class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = ["id", "name", "category", "role"]


class TodoSerializer(serializers.ModelSerializer):
    completed = serializers.SerializerMethodField()

    class Meta:
        model = Todo
        fields = ["id", "title", "order_index", "topic", "completed"]

    def get_completed(self, obj):
        completed_ids = self.context.get("completed_ids")
        return obj.id in completed_ids if completed_ids is not None else False