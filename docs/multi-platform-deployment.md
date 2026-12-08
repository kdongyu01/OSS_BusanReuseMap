# 멀티 플랫폼 배포 자동화 전략

## 1. 배포 플랫폼 구성

| 플랫폼 | 역할 | 워크플로우 / 설정 | 라이브 URL / 엔드포인트 |
|---|---|---|---|
| GitHub Pages | 기본 프로덕션 정적 배포 | `.github/workflows/ci.yml` | https://kdongyu01.github.io/OSS_BusanReuseMap/ |
| PR Preview | PR별 변경 사전 검증 및 아티팩트/프리뷰 | `.github/workflows/pr-preview.yml`, `vercel.json`, `netlify.toml` | PR 코멘트 자동 링크 |
| GitHub Container Registry (GHCR) | 컨테이너 이미지 빌드·스모크테스트·배포 | `Dockerfile`, `.github/workflows/docker-publish.yml` | `ghcr.io/kdongyu01/oss-busan-reuse-map` |
| Google Cloud Run (GCP) | 서버리스 컨테이너 프로덕션 배포 | `.github/workflows/deploy-cloud-run.yml` | 서울 리전(`asia-northeast3`), `/health` |

## 2. Docker 기반 배포 파이프라인 전략

1. **멀티스테이지 빌드**: `node:22-alpine`에서 `npm ci` + `npm run build`를 실행하고, 최종 런타임 이미지는 `nginx:1.27-alpine`에 정적 번들(`dist/`)만 복사해 이미지 크기를 최소화합니다.
2. **컨테이너 스모크 테스트**: GHCR 푸시 전 CI 러너에서 컨테이너를 기동해 `/health`와 `/` 응답을 검증합니다.
3. **태그 전략**: `latest`, `sha-<커밋해시>`, 시맨틱 버전(`v*`) 태그를 함께 부여해 즉시 롤백이 가능하도록 관리합니다.

## 3. 클라우드 헬스체크 및 모니터링 설정

- **헬스체크 엔드포인트**: `GET /health` → `200 OK` (`{"status":"ok","service":"oss-busan-reuse-map"}`)
- **컨테이너 자체 헬스체크**: `Dockerfile` 내 `HEALTHCHECK` 지시어로 30초 간격 점검
- **배포 후 자동 검증**: `deploy-cloud-run.yml`에서 배포 직후 `/health`를 최대 5회 재시도 검증하며, 실패 시 파이프라인을 중단해 장애 트래픽 유입을 차단합니다.
- **트래픽 롤백**: Cloud Run 리비전(Revision) 단위 트래픽 분할을 사용해 이상 감지 시 직전 정상 리비전으로 100% 즉시 복구합니다.
