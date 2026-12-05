## Xưởng phát triển tự động

Mã của MiraiKobo do tác tử AI viết trong xưởng phát triển tự động (kế hoạch mục 13, ADR 0016). Mọi tác tử đọc `AGENTS.md` trước: đặc tả ở đâu, cách chạy, quy tắc, những gì không được sửa, và thế nào là xong. Phần mềm của xưởng nằm trong `xuong/` (xem `xuong/README.md`).

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for lamnguyen92dn/MiraiKobo, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
