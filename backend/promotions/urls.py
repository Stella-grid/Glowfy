from django.urls import path

from .views import PublicPromotionListView, OwnerPromotionDetailView, OwnerPromotionListCreateView

urlpatterns = [
    path("promotions/", PublicPromotionListView.as_view(), name="promotions_public"),
    path("owner/settings/promotions/", OwnerPromotionListCreateView.as_view(), name="owner_promotions"),
    path("owner/settings/promotions/<int:pk>/", OwnerPromotionDetailView.as_view(), name="owner_promotion_detail"),
]
