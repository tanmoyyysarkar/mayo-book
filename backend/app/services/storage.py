"""File storage abstraction with a local-disk implementation."""

import shutil
from functools import lru_cache
from pathlib import Path
from typing import BinaryIO, Protocol


class Storage(Protocol):
    """Interface implemented by any file storage backend."""

    def save(self, key: str, src: BinaryIO) -> None: ...
    def open(self, key: str) -> BinaryIO: ...
    def delete(self, key: str) -> None: ...


class LocalStorage:
    """Stores uploaded files under a root directory on the local filesystem."""

    def __init__(self, root: Path) -> None:
        self.root = root.resolve()
        self.root.mkdir(parents=True, exist_ok=True)

    def _resolve(self, key: str) -> Path:
        """Turn a storage key into a safe absolute path inside `root`."""
        path = (self.root / key).resolve()
        # Reject keys such as "../secret" that escape the storage folder.
        if not path.is_relative_to(self.root):
            raise ValueError("Invalid storage key")
        return path

    def save(self, key: str, src: BinaryIO) -> None:
        """Copy all bytes from `src` into the file identified by `key`."""
        path = self._resolve(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("wb") as dst:
            shutil.copyfileobj(src, dst)

    def open(self, key: str) -> BinaryIO:
        """Open the stored file for binary reading (caller closes it)."""
        return self._resolve(key).open("rb")

    def delete(self, key: str) -> None:
        """Remove the stored file; missing files are ignored."""
        self._resolve(key).unlink(missing_ok=True)


@lru_cache
def get_storage() -> Storage:
    """FastAPI dependency returning a cached storage instance for backend/var/uploads."""
    root = Path(__file__).resolve().parents[2] / "var" / "uploads"
    return LocalStorage(root)
