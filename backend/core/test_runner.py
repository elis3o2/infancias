from importlib import import_module

from django.apps import apps
from django.test.runner import DiscoverRunner


class UnmanagedModelTestRunner(DiscoverRunner):
    """Crea las tablas legacy solamente en la base efímera de pruebas."""

    def setup_databases(self, **kwargs):
        for nombre in ("domicilio", "solicitud", "persona"):
            import_module(f"src.apps.{nombre}.models")
        self.modelos_legacy = [modelo for modelo in apps.get_models() if not modelo._meta.managed]
        for modelo in self.modelos_legacy:
            modelo._meta.managed = True
        return super().setup_databases(**kwargs)

    def teardown_databases(self, old_config, **kwargs):
        try:
            super().teardown_databases(old_config, **kwargs)
        finally:
            for modelo in self.modelos_legacy:
                modelo._meta.managed = False
