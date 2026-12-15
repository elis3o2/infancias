from unicodedata import combining, normalize

from rest_framework.permissions import BasePermission, SAFE_METHODS


def is_entrada(user):
    return bool(user and user.is_authenticated and user.groups.filter(name="entrada").exists())

def is_admision(user):
    return bool(user and user.is_authenticated and user.groups.filter(name="admision").exists())


class IsEntadaPermission(BasePermission):

    def has_permission(self, request, view):
        return is_entrada(request.user)


class IsAdmisionPermission(BasePermission):

    def has_permission(self, request, view):
        return is_admision(request.user)



class ReadOnly(BasePermission):

    def has_permission(self, request, view):
        return request.method in SAFE_METHODS
