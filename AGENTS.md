# 충북여가문화협회 사이트 작업 지침

이 저장소는 kidari-opa/CB이며 운영 브랜치는 main, Cloudflare Worker는 cb-instructors입니다.
운영 주소는 https://cb-instructors.cb-leisure.workers.dev/ 입니다. 주소가 바뀐 경우 Cloudflare의 현재 서브도메인을 확인합니다.

## 사이트 수정 요청

- 사용자가 이 사이트의 수정을 요청하면 해당 변경의 테스트, main 반영, 운영 배포와 확인까지 같은 작업에서 진행합니다. 사용자가 미리보기만 원하거나 배포를 보류하면 그 요청을 따릅니다. 설명이나 검토만 요청한 경우에는 배포하지 않습니다.
- 먼저 origin/main과 작업 트리를 확인합니다. 이번에 요청된 변경만 커밋합니다. 관련 없는 커밋과 기존 작업은 보존합니다. 다른 PR을 자동 병합하거나 강제 푸시하지 않습니다.
- 환경에 맞춰 npm ci로 준비합니다. 화면 변경은 PC와 모바일에서 확인합니다. 검토한 변경을 최신 main에 합친 뒤 깨끗한 main에서 npm run release -- --builds 를 실행합니다. 테스트와 빌드, 배포 사전 점검이 성공하면 main에 일반 푸시하고 운영 Worker에 자동 배포됩니다. 브랜치 보호가 있다면 필수 검사를 준수하고 해당 작업 PR만 병합합니다.
- 현재 설정은 Cloudflare Builds 자동 배포입니다. main에 푸시하면 Cloudflare가 npm run build와 npx wrangler deploy를 실행합니다. npm run release 대신 npm run release -- --builds 를 사용해 중복 배포를 피합니다. 이 방식은 Wrangler 인증이 필요 없습니다. Builds 연결이 해제된 경우에만 npm run release로 직접 배포합니다.
- 새 환경에서 Wrangler 인증이 없으면 연결된 Cloudflare 앱의 Workers 배포 기능을 확인합니다. 기존 Worker, 정적 파일, 요청 제한 설정과 모든 비밀 값을 보존합니다. 필요한 권한이 없으면 실제로 완료한 부분과 남은 인증을 구분해 알립니다.
- npm run release -- --verify 로 GitHub main과 /release.json의 커밋이 같고 홈페이지와 /api/inquiry가 정상인지 확인합니다. 실제 문의 메일은 사용자가 테스트 발송을 요청한 경우에만 보냅니다.
- 메일 주소, 앱 비밀번호, API 키는 Git, 화면, 로그에 남기지 않습니다. 운영 비밀 값은 Cloudflare Secrets에서 유지합니다. 작업 결과에 운영 링크와 반영된 커밋을 포함합니다.
