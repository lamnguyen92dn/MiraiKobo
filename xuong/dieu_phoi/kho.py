"""Thao tác git và GitHub của điều phối (qua git và gh). Chỉ chạy trong CI (môi trường dùng xong bỏ)."""
from __future__ import annotations

import json
import os
import subprocess

from xuong.chung import GOC

BOT = ["-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"]


class Kho:
    def __init__(self, thu: bool = False):
        self.thu = thu

    def _chay(self, cmd: list[str], check: bool = True, env: dict | None = None) -> str:
        if self.thu:
            print("[thử]", " ".join(cmd))
            return ""
        p = subprocess.run(cmd, cwd=GOC, capture_output=True, text=True, encoding="utf-8",
                           env={**os.environ, **(env or {})})
        if check and p.returncode != 0:
            raise RuntimeError(f"{' '.join(cmd)}\n{p.stdout}\n{p.stderr}")
        return p.stdout

    # ---------- git ----------
    def ve_nhanh_chinh(self) -> None:
        self._chay(["git", "fetch", "origin", "main"])
        self._chay(["git", "switch", "-C", "main", "origin/main"])

    def tao_nhanh(self, nhanh: str) -> None:
        self._chay(["git", "fetch", "origin"])
        co = self._chay(["git", "ls-remote", "--heads", "origin", nhanh]).strip()
        self._chay(["git", "switch", "-C", nhanh, f"origin/{nhanh}" if co else "origin/main"])

    def commit(self, thong_diep: str, tep: list[str] | None = None) -> bool:
        self._chay(["git", "add", *(tep or ["-A"])])
        if not self.thu and not self._chay(["git", "diff", "--cached", "--name-only"]).strip():
            return False
        self._chay(["git", *BOT, "commit", "-m", thong_diep])
        return True

    def day(self, nhanh: str) -> None:
        self._chay(["git", "push", "-u", "origin", nhanh])

    def ghi_nhanh_chinh(self, thong_diep: str, tep: list[str]) -> None:
        """Ghi tệp của điều phối (lo_trinh/, exec-plans/, docs/quyet_dinh_tac_tu/, kiểm thử đã khóa) thẳng vào main."""
        if self.commit(thong_diep, tep):
            self.day("main")

    def dua_vao_nhanh_chinh(self, nhanh: str) -> None:
        self._chay(["git", "switch", "main"])
        self._chay(["git", "merge", "--ff-only", nhanh])
        self.day("main")

    def diff(self, base: str = "origin/main") -> str:
        return self._chay(["git", "diff", f"{base}...HEAD"])

    # ---------- GitHub ----------
    def mo_pr(self, nhanh: str, tieu_de: str, than: str, nhan: tuple[str, ...] = ()) -> int:
        cmd = ["gh", "pr", "create", "--base", "main", "--head", nhanh, "--title", tieu_de, "--body", than]
        for n in nhan:
            cmd += ["--label", n]
        out = self._chay(cmd)
        return int(out.strip().rsplit("/", 1)[-1]) if out.strip() else 0

    def ci(self, pr: int) -> tuple[str, list[str]]:
        """("pass" | "fail" | "pending", [tên kiểm trượt]). Không tính kiểm xuong/danh-gia (do điều phối đặt)."""
        if self.thu:
            return "pending", []
        out = self._chay(["gh", "pr", "checks", str(pr), "--json", "name,bucket"], check=False)
        try:
            ds = [c for c in json.loads(out or "[]") if c["name"] != "xuong/danh-gia"]
        except json.JSONDecodeError:
            return "pending", []
        if any(c["bucket"] == "fail" or c["bucket"] == "cancel" for c in ds):
            return "fail", [c["name"] for c in ds if c["bucket"] in ("fail", "cancel")]
        if not ds or any(c["bucket"] == "pending" for c in ds):
            return "pending", []
        return "pass", []

    def nhat_ky_loi(self, pr: int, gioi_han: int = 15000) -> str:
        nhanh = self._chay(["gh", "pr", "view", str(pr), "--json", "headRefName", "-q", ".headRefName"]).strip()
        runs = self._chay(["gh", "run", "list", "--branch", nhanh, "--status", "failure", "--json", "databaseId", "-q", ".[].databaseId"], check=False).split()
        return "".join(self._chay(["gh", "run", "view", r, "--log-failed"], check=False) for r in runs[:2])[-gioi_han:]

    def diff_pr(self, pr: int) -> str:
        return self._chay(["gh", "pr", "diff", str(pr)])

    def dat_trang_thai(self, pr: int, state: str, mo_ta: str) -> None:
        sha = self._chay(["gh", "pr", "view", str(pr), "--json", "headRefOid", "-q", ".headRefOid"]).strip()
        self._chay(["gh", "api", f"repos/{{owner}}/{{repo}}/statuses/{sha or 'SHA'}", "-f", f"state={state}",
                    "-f", "context=xuong/danh-gia", "-f", f"description={mo_ta[:140]}"])

    def gop(self, pr: int) -> None:
        self._chay(["gh", "pr", "merge", str(pr), "--squash", "--delete-branch"])

    def binh_luan(self, so: int, noi_dung: str, la_issue: bool = False) -> None:
        self._chay(["gh", "issue" if la_issue else "pr", "comment", str(so), "--body", noi_dung])
