# GitHub Packages, Docker 및 의존성 보안 자동화

## 1. npm 패키지 배포 및 버전 업데이트

- 패키지명: `@kdongyu01/oss-busan-reuse-utils` (`packages/material-matching/`)
- Workflow: `.github/workflows/package-publish.yml`
- 실행 트리거: `workflow_dispatch` 또는 `package-v*` 태그 push
- 버전 업데이트 절차(`1.0.0 -> 1.0.1`):
  1. `packages/material-matching/package.json`을 `1.0.0`으로 배포(`git tag package-v1.0.0 && git push origin package-v1.0.0`)
  2. 패치 변경 후 버전을 `1.0.1`로 업데이트(`npm version patch --prefix packages/material-matching`)
  3. `package-v1.0.1` 태그 push 또는 Workflow 수동 실행으로 재배포 검증

## 2. Docker 이미지 자동 빌드·푸시 및 로컬 검증

- 설정 파일: `Dockerfile` (Node 22 멀티스테이지 빌드 + Nginx 1.27 + `/health` 헬스체크), `nginx.conf`, `.dockerignore`
- Workflow: `.github/workflows/docker-publish.yml`
- 레지스트리: `ghcr.io/kdongyu01/oss-busan-reuse-map`
- 로컬 실행 검증 명령:
  ```bash
  docker build -t oss-busan-reuse-map:local .
  docker run -d --name reuse-map -p 8080:8080 oss-busan-reuse-map:local
  curl http://127.0.0.1:8080/health
  docker rm -f reuse-map
  ```

## 3. Dependabot 정책 및 보안 스캔 자동화

- `.github/dependabot.yml`: npm(루트 및 `packages/material-matching`), `github-actions`, `docker` 에코시스템에 대해 매주 월요일 스케줄과 `minor`/`patch` 그룹화 적용
- `.github/workflows/dependabot-auto-merge.yml`: Dependabot의 `minor`/`patch` PR에 대해 `gh pr merge --auto --squash`로 자동 병합을 예약합니다. 저장소 설정에서 자동 병합(Allow auto-merge)과 `main` 필수 상태 검사를 켜야 CI 통과 후에만 병합되며, `major` 업데이트는 수동 검토합니다.
- `.github/workflows/security-scan.yml`: `npm audit --json` 결과를 Markdown/JSON 리포트 Artifact로 업로드하고, High/Critical 취약점 발견 시 GitHub Issue를 자동 생성·갱신
