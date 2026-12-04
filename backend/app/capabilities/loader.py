"""Bộ nạp module chung: mọi tệp `*.py` trong `capabilities/modules/` và các thư mục khai trong biến môi trường
`TTHC_CAPABILITY_MODULE_PATHS` (hạ tầng cấu hình; ví dụ module sandbox). Mỗi tệp module xuất `DECLARATION` (dict) và
đăng ký binding/thủ tục của nó khi được import. Thêm module = thêm tệp module; không sửa tệp nào ở đây."""
from __future__ import annotations

import importlib
import importlib.util
import os
import pathlib
import sys
import threading

BUILTIN_DIR = pathlib.Path(__file__).parent / "modules"
_lock = threading.Lock()
_loaded: dict[str, dict] = {}   # module_id → declaration
_files: set[str] = set()


def _module_dirs() -> list[pathlib.Path]:
    dirs = [BUILTIN_DIR]
    for p in (os.environ.get("TTHC_CAPABILITY_MODULE_PATHS") or "").split(os.pathsep):
        if p.strip():
            dirs.append(pathlib.Path(p.strip()))
    return dirs


def _import_file(path: pathlib.Path):
    if path.parent == BUILTIN_DIR:
        return importlib.import_module(f"app.capabilities.modules.{path.stem}")
    name = f"tthc_ext_module_{path.parent.name}_{path.stem}"
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


def load_all() -> list[dict]:
    """Nạp (idempotent) mọi module; trả danh sách declaration theo module_id."""
    from . import core_bindings  # noqa: F401 — binding UI dùng chung (mở form/màn hình đã đăng ký)
    from ..plugins import catalog_gen  # noqa: F401 — binding đọc dữ liệu chung cho mọi plugin
    with _lock:
        for d in _module_dirs():
            if not d.is_dir():
                continue
            for f in sorted(d.glob("*.py")):
                if f.name.startswith("_") or str(f) in _files:
                    continue
                mod = _import_file(f)
                decls = getattr(mod, "DECLARATIONS", None) or [getattr(mod, "DECLARATION", None)]
                for decl in decls:
                    if isinstance(decl, dict):
                        _loaded[decl["module_id"]] = decl
                _files.add(str(f))
        return [_loaded[k] for k in sorted(_loaded)]


def declarations() -> list[dict]:
    """Module từ tệp + module sinh từ plugin đang kích hoạt (khai báo trên trang Plugin, lưu trong CSDL)."""
    from ..plugins import catalog_gen
    return load_all() + catalog_gen.declarations_tx()
