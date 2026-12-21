# 충북여가문화협회 강사 매칭

복지시설·학교·기관 담당자가 프로그램별 강사를 비교한 뒤 협회에 상담을 신청하는 반응형 웹사이트입니다. 강사 정보와 문의 양식, 매칭 절차, 협회 소개, 자주 묻는 질문, 개인정보처리방침을 한 페이지에 구성했습니다.

## 운영 준비

1. [강사 목록](src/catalog.js)에 사진 공개 동의를 받은 실제 강사와 프로그램을 등록합니다. 예시 사진은 [public/photos](public/photos)에 있으며 8명의 이름과 소개는 가상입니다. 강사별 고유 ID를 유지하고 분야는 `categories` 항목을 사용합니다. 교체 후 `sampleProfiles`를 `false`로 변경합니다.
2. [개인정보처리방침과 동의문](src/Contact.jsx)의 담당 부서, 권리 행사 창구, 시행일, 수집 항목 및 보관 기한을 실제 운영 방식에 맞게 확인합니다. 초안은 다음메일과 Gmail 수신, 협회 직접 회신, 최대 90일 보관을 전제로 작성했습니다. 호스팅과 메일 업체의 처리위탁 및 국외이전 여부도 확인하세요. 두 수신함의 문의 메일과 발신함 사본은 담당자가 기한 안에 휴지통까지 파기해야 합니다. 사이트가 받은편지함에서 메일을 자동 삭제하지 않습니다.
3. 운영 서버에 아래 환경 변수를 입력하고 HTTPS로 배포합니다. 실서버에서 테스트 문의를 한 건 보내 정상 수신과 스팸함 분류 여부를 확인한 뒤 접수를 시작합니다.

## Cloudflare Workers 배포

[공개 사이트](https://cb-instructors.cb-leisure.workers.dev/)는 [wrangler.jsonc](wrangler.jsonc)에서 지정한 cb-instructors Worker가 제공합니다. 정적 파일과 /api/inquiry가 같은 주소에서 동작합니다. 사이트 변경은 [저장소 작업 지침](AGENTS.md)에 따라 반영합니다. 검토한 변경을 main에 로컬 커밋한 뒤 인증된 환경에서 `npm run release`를 실행하면 테스트, 빌드, GitHub 푸시, Cloudflare 배포, 운영 확인을 차례로 진행합니다. 단순 푸시만으로는 배포되지 않습니다. 운영 확인만 하려면 `npm run release -- --verify`를 사용합니다.

- Cloudflare 대시보드의 Workers & Pages → cb-instructors → Settings → Variables and Secrets에서 수신 주소와 인증 정보를 **Secret** 유형으로 관리합니다.
- Gmail로 보내려면 두 수신처 중 하나가 발신할 Gmail 계정이어야 합니다. [Google 앱 비밀번호](https://myaccount.google.com/apppasswords)에서 전용 비밀번호를 만들고 GMAIL_APP_PASSWORD에 저장한 뒤 Deploy를 누릅니다. 일반 로그인 비밀번호는 사용하지 않습니다. 2단계 인증을 켜야 하며 일부 계정은 앱 비밀번호 발급이 제한됩니다.
- 다음메일에서 보내려면 GMAIL_APP_PASSWORD를 비우고 SMTP_USER와 SMTP_PASSWORD를 사용합니다. 발신 방법은 하나만 선택합니다. Cloudflare에서는 포트 465의 암호화된 SMTP 연결만 지원합니다.
- 수신 주소와 발신 인증은 Worker에서만 사용합니다. 로그인 정보가 없으면 문의 폼은 발송을 중지합니다. 준비 상태는 설정값이 채워졌는지를 뜻하므로, 변경 후 브라우저를 새로 열고 테스트 문의를 보낸 뒤 두 메일함을 확인합니다.
- Cloudflare에서는 접속 주소별로 60초에 5회까지 요청을 허용합니다. 여러 지역에서 처리될 수 있으므로 실제 운영 전에 개인정보 처리위탁, 국외이전 및 보관 절차를 확인합니다.

로컬에서는 npm ci 이후 아래 명령을 사용합니다. 개발용 파일 .dev.vars, .env.local과 Cloudflare 인증 정보는 커밋하지 않습니다.

```sh
npm test
npm run cf:dev
# 로컬 서버를 종료한 뒤 배포 권한이 있는 계정으로 로그인
npx wrangler login
npm run deploy
```

## 메일 설정

다음메일을 사용한다면 PC에서 메일 환경설정의 외부 메일 프로그램 사용 설정(POP3/SMTP 등)을 확인합니다. 카카오계정 보안 설정에서 메일 앱 전용 비밀번호를 발급해 배포 서비스의 비공개 환경 변수에 입력합니다. 일반 계정 비밀번호나 앱 비밀번호를 채팅, 코드, 커밋, 빌드 로그에 남기지 마세요.

| 변수 | 값 |
|---|---|
| `CONTACT_TO` | 기본 수신 주소 |
| `CONTACT_CC` | 같은 문의를 함께 받을 추가 주소 |
| `GMAIL_APP_PASSWORD` | Gmail 수신 계정에서 발신하는 경우 사용하는 앱 비밀번호 |
| `SMTP_USER` | 발송 계정의 메일 클라이언트용 로그인 ID |
| `SMTP_PASSWORD` | 발송 계정의 앱 전용 비밀번호 |
| `SMTP_HOST` | 기본값 `smtp.daum.net` |
| `SMTP_PORT` | 기본값 `465`(TLS). 다른 포트는 STARTTLS 필수 |
| `SMTP_FROM` | 발송과 수신 계정이 다를 때만 입력하는 발신 허용 주소 |
| `TRUST_PROXY_HOPS` | 자체 Node 서버의 신뢰하는 프록시 단계 수. 직접 접속 시 비워 둡니다. |

프런트엔드에 포함되는 `VITE_` 접두사는 사용하지 않습니다. 환경 변수는 서버 재시작이나 재배포 후 반영됩니다. `GET /api/inquiry`는 필수 설정 유무만 반환합니다. 인증과 수신 여부는 실제 발송으로 확인해야 합니다. 미설정 시 전송 버튼을 비활성화하고, 발송 실패 시 입력값을 유지합니다. 사용자 입력으로 수신처를 변경할 수 없습니다.

## 실행 환경과 배포

Node.js 22.13 이상과 npm을 사용합니다. 로컬 설정은 `.env.example`을 `.env.local`로 복사해 입력합니다. 이 파일은 Git에서 제외됩니다.

```sh
npm ci
npm run dev
```

기본 주소는 http://localhost:3000 입니다. 프런트엔드는 React, Vite, Motion으로 실행되며 Node에서 같은 주소의 문의 API를 제공합니다.

```sh
npm test
npm run build
npm start
```

- **Node 호스팅** — 설치와 빌드 후 `npm start`를 실행합니다. 기본 포트는 3000이며 `PORT`로 변경할 수 있습니다. HTTPS 프록시에서 요청 크기와 접속 제한, 로그 보관 기간을 설정하세요.
- **Vercel** — 저장소의 루트를 가져와 Vite 프리셋과 `dist` 출력 폴더를 사용합니다. 서버 함수 [api/inquiry.js](api/inquiry.js)가 함께 배포되도록 설정하고 메일 변수를 등록합니다. 배포 환경에서 외부 SMTP 연결과 수신을 확인합니다.
- GitHub Pages처럼 정적 파일만 제공하는 호스팅에서는 문의 API가 동작하지 않습니다. 빌드 산출물에 수신 주소를 직접 입력하지 마세요.

문의는 서버에서 유효성, 개인정보 동의, 자동 입력 여부를 검사한 뒤 일반 텍스트 메일로 보냅니다. 자체 Node 서버의 접속 주소별 요청 제한은 인스턴스 메모리 기준 10분당 5회입니다. 여러 인스턴스로 운영하는 경우 호스팅 방화벽에서도 동일한 제한을 적용하고 신뢰하는 프록시 설정을 검토합니다. 강사 북마크는 현재 화면에서만 유지됩니다.

## 디자인 및 출처

- [Motion Animate Web](https://github.com/BerkCanpolat/Motion-Animate-Web)의 스크롤 연동과 전환 방식을 참고해 화면을 새로 작성했습니다.
- [Motion](https://github.com/motiondivision/motion)으로 사진의 스크롤 효과, 슬라이드 전환 및 강사 목록 재배치를 구현했습니다. 움직임 줄이기 설정을 지원합니다.
- 사진은 이 프로젝트용으로 AI 생성한 예시 이미지입니다. 협회의 실적 또는 특정 강사의 신원 확인 자료가 아닙니다.
- [Pretendard](https://github.com/orioncactus/pretendard)는 [SIL OFL](public/pretendard-LICENSE.txt)이 적용되며 사이트에서 직접 제공합니다. 아이콘은 [Lucide](https://lucide.dev/)를 사용합니다.
