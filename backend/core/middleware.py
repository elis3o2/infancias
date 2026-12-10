"""Archivos de la misma compilación bajo los prefijos público e interno."""
from pathlib import Path

from django.conf import settings
from whitenoise.middleware import WhiteNoiseMiddleware


class FrontendStaticFilesMiddleware(WhiteNoiseMiddleware):
    def __init__(self, get_response):
        super().__init__(get_response)
        prefixes = ("/formularioinfancias/", "/casainfancias/")
        # Conservar también los archivos recopilados de versiones anteriores.
        if self.static_root:
            for prefix in prefixes:
                if prefix != self.static_prefix:
                    self.add_files(self.static_root, prefix=prefix)

        # El HTML y sus archivos deben provenir de la misma compilación,
        # aun si collectstatic todavía no copió el nuevo archivo con hash.
        dist = getattr(settings, "FRONTEND_DIST", None)
        if dist and Path(dist).is_dir():
            for prefix in prefixes:
                self.add_files(dist, prefix=prefix)
