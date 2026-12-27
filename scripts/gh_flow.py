#!/usr/bin/env python3
"""이슈, PR, 머지를 .github 템플릿대로 만드는 도구. Git 규칙(CLAUDE.md)을 코드로 강제한다.

  python3 -I scripts/gh_flow.py issue feature "매물 수정 API" -s "한 줄 설명" -i "작업 1" -i "작업 2"
  python3 -I scripts/gh_flow.py issue bug "검색 커서 중복" -i "문제 상황" --log "로그나 재현 방법"
  python3 -I scripts/gh_flow.py pr "매물 수정 API" -i "바꾼 것 1" -i "바꾼 것 2"
  python3 -I scripts/gh_flow.py merge 14

제목, 라벨, 본문의 틀은 템플릿 파일에서 읽는다. 사람은 제목과 항목만 넣는다.
템플릿의 자리표시 문구가 바뀌면 조용히 틀리게 만들지 않고 멈춘다.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(subprocess.run(["git", "rev-parse", "--show-toplevel"], text=True,
                           capture_output=True).stdout.strip() or Path(__file__).resolve().parent.parent)
TEMPLATES = ROOT / ".github"
BASE = "develop"
BRANCH_PREFIX = {"feature": "feat", "bug": "fix", "refactor": "refactor"}
TYPE_OF_PREFIX = {v: k for k, v in BRANCH_PREFIX.items()}
BRANCH_RE = re.compile(r"^(feat|fix|refactor)/#(\d+)$")


def die(msg: str) -> None:
    sys.exit(f"gh_flow: {msg}")


def run(*cmd: str, capture: bool = True) -> str:
    r = subprocess.run(cmd, cwd=ROOT, text=True, capture_output=capture)
    if r.returncode != 0:
        die(f"{' '.join(cmd[:3])} 실패\n{(r.stderr or r.stdout or '').strip()}")
    return (r.stdout or "").strip()


def require_clean() -> None:
    if run("git", "status", "--porcelain"):
        die("커밋하지 않은 변경이 있다. 먼저 커밋하거나 정리한다")


def read_template(path: Path) -> tuple[dict, str]:
    text = path.read_text()
    meta, body = {}, text
    m = re.match(r"^---\n(.*?)\n---\n", text, flags=re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip().strip("'\"")
        body = text[m.end():]
    return meta, body.strip() + "\n"


def replace_once(body: str, old: str, new: str, path: Path) -> str:
    if old not in body:
        die(f"{path.relative_to(ROOT)}에서 자리표시 '{old.splitlines()[0]}'를 못 찾았다. 템플릿과 이 도구를 같이 고친다")
    return body.replace(old, new, 1)


# 항목은 '매물 등록 및 반경 검색'처럼 명사형으로 끝낸다. '~한다', '~했다' 같은 문장체는 막는다
SENTENCE_END = re.compile(r"(다|다\.|요|요\.)$")


def check_style(texts: list[str]) -> None:
    bad = [t for t in texts if t and SENTENCE_END.search(t.strip())]
    if bad:
        die("항목은 명사형으로 쓴다 (예: '매물 등록 및 내 동네 반경 검색'). 문장체: " + " / ".join(bad))


def bullets(items: list[str], check: bool) -> str:
    mark = "- [ ] " if check else "- "
    return "\n".join(mark + i for i in items)


def cmd_issue(a: argparse.Namespace) -> None:
    check_style([a.title, a.summary or "", *a.item])
    require_clean()
    path = TEMPLATES / "ISSUE_TEMPLATE" / f"{a.type}.md"
    meta, body = read_template(path)
    prefix, label = meta.get("title", "").strip() + " ", meta.get("labels", "")
    if not prefix.strip() or not label:
        die(f"{path.name} 머리말에 title이나 labels가 없다")
    if a.type == "feature":
        if not a.summary:
            die("feature 이슈는 -s 한 줄 설명이 필요하다")
        body = replace_once(body, "> 추가하려는 기능에 대한 설명을 간결하게 작성해주세요.\n- 기능 설명", f"> {a.summary}", path)
        body = replace_once(body, "- [ ] 기능 1\n- [ ] 기능 2", bullets(a.item, True), path)
    elif a.type == "bug":
        body = replace_once(body, "- [ ] 문제 상황", bullets(a.item, True), path)
        body = replace_once(body, "- 서버 로그 또는 사진 첨부", f"- {a.log or '없음'}", path)
    else:
        body = replace_once(body, "- [ ] 내용 1\n- [ ] 내용 2", bullets(a.item, True), path)
    url = run("gh", "issue", "create", "--title", f"{prefix}{a.title}", "--label", label, "--body", body)
    number = url.rstrip("/").rsplit("/", 1)[-1]
    branch = f"{BRANCH_PREFIX[a.type]}/#{number}"
    run("git", "fetch", "-q", "origin", BASE)
    run("git", "switch", "-q", BASE)
    run("git", "pull", "-q", "--ff-only", "origin", BASE)
    run("git", "switch", "-q", "-c", branch)
    print(json.dumps({"issue": int(number), "url": url, "branch": branch}, ensure_ascii=False))


def current_branch() -> tuple[str, str, str]:
    branch = run("git", "branch", "--show-current")
    m = BRANCH_RE.match(branch)
    if not m:
        die(f"브랜치 '{branch}'가 규칙(feat|fix|refactor/#번호)에 맞지 않는다")
    return branch, m.group(1), m.group(2)


def cmd_pr(a: argparse.Namespace) -> None:
    check_style([a.title, *a.item])
    require_clean()
    branch, prefix, number = current_branch()
    issue = json.loads(run("gh", "issue", "view", number, "--json", "state,labels"))
    if issue["state"] != "OPEN":
        die(f"이슈 #{number}가 열려 있지 않다")
    if run("gh", "pr", "list", "--head", branch, "--state", "open", "--json", "number", "-q", "length") != "0":
        die(f"{branch}에 이미 열린 PR이 있다")
    if not run("git", "log", f"origin/{BASE}..HEAD", "--oneline"):
        die(f"{BASE} 대비 커밋이 없다")
    path = TEMPLATES / "PULL_REQUEST_TEMPLATE.md"
    _, body = read_template(path)
    body = replace_once(body, "- close #작업한_이슈_번호", f"- close #{number}", path)
    body = replace_once(body, "- 내용을 적어주세요.", bullets(a.item, False), path)
    label = TYPE_OF_PREFIX[prefix]
    run("git", "push", "-q", "-u", "origin", branch)
    url = run("gh", "pr", "create", "--base", BASE, "--head", branch, "--label", label,
              "--title", f"{prefix}: {a.title}", "--body", body)
    print(json.dumps({"pr": int(url.rsplit("/", 1)[-1]), "url": url, "closes": int(number)}, ensure_ascii=False))


def cmd_merge(a: argparse.Namespace) -> None:
    pr = json.loads(run("gh", "pr", "view", str(a.number), "--json",
                        "baseRefName,headRefName,state,mergeable,statusCheckRollup,files"))
    if pr["state"] != "OPEN":
        die(f"PR #{a.number}가 열려 있지 않다")
    if pr["baseRefName"] != BASE:
        die(f"PR #{a.number}의 대상이 {BASE}가 아니다")
    if not BRANCH_RE.match(pr["headRefName"]):
        die(f"브랜치 '{pr['headRefName']}'가 규칙에 맞지 않는다")
    checks = pr.get("statusCheckRollup") or []
    bad = [c.get("name") for c in checks
           if (c.get("conclusion") or c.get("state")) not in ("SUCCESS", "SKIPPED", "NEUTRAL")]
    # ci.yml의 paths-ignore('**.md', 'docs/**')와 같은 기준. 문서만 바뀐 PR은 CI가 안 돌아서 체크가 없다
    files = pr.get("files") or []
    docs_only = bool(files) and all(f["path"].endswith(".md") or f["path"].startswith("docs/") for f in files)
    if bad or (not checks and not docs_only):
        die(f"CI가 통과하지 않았다: {bad or '체크 없음'}")
    run("gh", "pr", "merge", str(a.number), "--merge")
    run("git", "fetch", "-q", "origin", BASE)
    if not run("git", "status", "--porcelain"):
        run("git", "switch", "-q", BASE)
        run("git", "pull", "-q", "--ff-only", "origin", BASE)
    print(json.dumps({"merged": a.number, "head": run("git", "log", "--oneline", "-1", f"origin/{BASE}")},
                     ensure_ascii=False))


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("issue")
    i.add_argument("type", choices=BRANCH_PREFIX)
    i.add_argument("title")
    i.add_argument("-s", "--summary")
    i.add_argument("-i", "--item", action="append", required=True)
    i.add_argument("--log")
    r = sub.add_parser("pr")
    r.add_argument("title")
    r.add_argument("-i", "--item", action="append", required=True)
    m = sub.add_parser("merge")
    m.add_argument("number", type=int)
    a = p.parse_args()
    {"issue": cmd_issue, "pr": cmd_pr, "merge": cmd_merge}[a.cmd](a)


if __name__ == "__main__":
    main()
