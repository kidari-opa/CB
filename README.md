# 충북여가문화협회 강사 매칭

복지시설·학교·기관 담당자가 프로그램별 강사를 비교한 뒤 협회에 상담을 신청하는 반응형 웹사이트입니다. 공개 화면은 다섯 페이지로 나뉘고 개인정보처리방침과 관리자는 별도로 유지합니다.

| 주소 | 화면 |
|---|---|
| `/` | 홈 |
| `/about/` | 협회 소개 |
| `/classes/` | 정기클래스 회원 모집과 월별 수업 이력 |
| `/matching/` | 매칭 분야, 강사 프로필, 매칭 절차 |
| `/contact/` | 자주 묻는 질문, 문의하기 |

[페이지 설정](src/pages.js)을 기준으로 메뉴와 각 경로의 HTML을 만듭니다. 이전 주소인 `/#instructors`, `/#contact` 등은 새 페이지의 해당 위치로 이동합니다. 분야는 `field`, 선택한 강사 ID는 `instructor`, 회원 문의는 `kind=member`로 전달합니다. 문의 양식의 연락처나 내용은 주소에 넣지 않습니다.

## 이전 사이트 복구

2026년 12월 23일 개편 전 사이트는 `backup/2026-12-23-previous-site` 브랜치에 그대로 보관했습니다. 되돌리려면 main에서 아래 명령으로 파일을 복원해 커밋한 뒤 배포합니다. 기록을 지우지 않으므로 새 사이트로 다시 돌아올 수도 있습니다.

```sh
git fetch origin backup/2026-12-23-previous-site
git rm -r -q .
git checkout FETCH_HEAD -- .
git commit -m "이전 사이트로 복구"
npm ci
npm run release -- --builds
```

## 이전 사이트와 비교

개편 전 화면을 [/previous/](https://cb-instructors.cb-leisure.workers.dev/previous/)에서 볼 수 있습니다. 백업 브랜치를 빌드한 파일이 `public/previous`에 있으며, 새 사이트에서 연결하지 않고 검색 엔진에도 노출하지 않습니다. 문의하기는 새 사이트와 같은 메일로 전달됩니다. 비교가 끝나면 `public/previous` 폴더와 이 단락을 삭제합니다. 백업 브랜치는 그대로 남습니다.

## 파일 구성

| 내용 | 파일 |
|---|---|
| 강사, 매칭 분야, 정기클래스 | [src/catalog.js](src/catalog.js) |
| 사진 | [public/photos](public/photos): `portrait-1`~`8`(강사), `field-*`(매칭 분야), `class-*`(정기클래스 월), `about`(협회 소개) |
| 정기클래스 회원 모집 문구 | [src/Classes.jsx](src/Classes.jsx) |
| 화면별 구성 | [src](src)의 `Hero`, `About`, `Classes`, `Fields`, `Directory`, `Steps`, `Faq`, `Contact` |
| 개인정보처리방침 | [privacy.html](privacy.html) |
| 문의 검사와 메일 발송 | [server/inquiry.js](server/inquiry.js) |
| 색과 배치 | [src/style.css](src/style.css) |

## 운영 준비

### 관리자 강사 관리

사이트 하단 개인정보처리방침 오른쪽의 **관리자**에서 `/admin`에 들어가 관리자 ID와 비밀번호로 로그인할 수 있습니다. 로그인 뒤 강사별 이름, 강사 메일 주소, 강사 휴대폰 번호, 사진 경로, 분야, 소개, 대상, 프로그램, 자격증, 학력·경력을 수정하고 강사를 추가하거나 삭제한 뒤 **전체 저장**을 누르면 공개 강사 목록에 반영됩니다. 강사 메일 주소와 휴대폰 번호는 관리자 화면과 문의 발송에만 사용하며 공개 강사 API에는 포함하지 않습니다. 선택 강사에게 연락처 전달에 동의한 문의는 해당 강사의 저장된 메일 주소와 휴대폰으로 발송되고, 정보가 없으면 해당 대표 수신처로 발송됩니다. 관리자 인증 정보는 화면이나 Git에 넣지 말고 `ADMIN_ID`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` Secret으로 설정합니다. 비밀번호는 PBKDF2-HMAC-SHA256과 개별 Salt를 사용한 일방향 해시로만 저장합니다.

관리자 화면의 **문의 발송 설정** 메뉴에서는 협회 추천·정기클래스 회원 문의의 대표 메일과 담당자 휴대폰을 각각 저장할 수 있습니다. 전화번호는 `010-0000-0000` 형식의 국내 휴대폰 번호를 입력해야 합니다. 별도 설정이 없으면 메일은 기존 `CONTACT_TO`를 기본 수신처로 사용합니다.

초기 비밀번호 해시는 저장소 루트에서 `printf '%s' '새 비밀번호' | node scripts/hash-admin-password.js`로 생성합니다. 출력된 한 줄을 Cloudflare Secret `ADMIN_PASSWORD_HASH`에 넣고, 원래의 `ADMIN_PASSWORD` Secret이 있다면 삭제한 뒤 Deploy합니다. 해시 생성 명령에 실제 비밀번호를 셸 히스토리에 남기지 않으려면 비밀번호를 표준입력으로 전달하는 별도 비밀 입력 방식을 사용하세요.

Node 서버는 `data/instructors.json`에 저장하며, Cloudflare Worker에서는 `INSTRUCTORS_KV` KV 바인딩을 사용합니다. 운영 배포 전에 Cloudflare KV namespace를 만든 뒤 `wrangler.jsonc`의 `kv_namespaces`에 `{ "binding": "INSTRUCTORS_KV", "id": "생성된 namespace ID" }`를 연결하고, `ADMIN_ID`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` 세 가지 관리자 값을 Secret으로 등록해야 저장 기능이 활성화됩니다. KV가 연결되지 않은 상태에서는 공개 목록 조회만 기본 카탈로그로 동작하고 관리자 저장은 차단됩니다.

1. [강사 목록](src/catalog.js)에 공개에 동의한 실제 강사와 프로그램을 등록합니다. 지금 등록된 8명은 화면 구성을 위한 가상 인물이며 사이트에도 ‘예시’로 표시됩니다. 강사별 고유 ID를 유지하고 분야는 `fields`의 이름을 사용합니다. 사진은 공개 동의를 받은 뒤 `public/photos`에 넣고 `photo`에 경로를 적습니다. 세로 사진(3:4)이 알맞습니다. 교체 후 `sampleProfiles`를 `false`로 바꾸면 예시 표시가 사라집니다.
2. [개인정보처리방침](privacy.html)과 [문의 동의문](src/Contact.jsx)의 담당 부서, 권리 행사 창구, 시행일, 수집 항목 및 보관 기한을 실제 운영 방식에 맞게 확인합니다. 초안은 다음메일과 Gmail 수신, 협회 직접 회신, 최대 90일 보관을 전제로 작성했습니다. 호스팅과 메일 업체의 처리위탁 및 국외이전 여부도 확인하세요. 두 수신함의 문의 메일과 발신함 사본은 담당자가 기한 안에 휴지통까지 파기해야 합니다. 사이트가 받은편지함에서 메일을 자동 삭제하지 않습니다.
3. 운영 서버에 아래 환경 변수를 입력하고 HTTPS로 배포합니다. 실서버에서 테스트 문의를 한 건 보내 정상 수신과 스팸함 분류 여부를 확인한 뒤 접수를 시작합니다.

## Cloudflare Workers 배포

[공개 사이트](https://cb-instructors.cb-leisure.workers.dev/)는 [wrangler.jsonc](wrangler.jsonc)에서 지정한 cb-instructors Worker가 제공합니다. 정적 파일과 /api/inquiry가 같은 주소에서 동작합니다. 사이트 변경은 [저장소 작업 지침](AGENTS.md)에 따라 반영합니다. Cloudflare Builds가 이 저장소의 main에 연결되어 있어 main에 푸시하면 자동으로 빌드하고 배포합니다. 검토한 변경을 main에 로컬 커밋한 뒤 `npm run release -- --builds`를 실행하면 테스트, 빌드, GitHub 푸시, 운영 확인을 차례로 진행합니다. 자동 배포 연결을 해제했다면 Cloudflare에 로그인한 환경에서 `npm run release`로 직접 배포합니다. 운영 확인만 하려면 `npm run release -- --verify`를 사용합니다.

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
| `INSTRUCTOR_EMAILS` | 선택 강사별 수신 주소 JSON. 예: `{"01":"강사1@example.com","02":"강사2@example.com"}`. Git에 저장하지 말고 Secret으로 관리합니다. |
| `GMAIL_APP_PASSWORD` | Gmail 수신 계정에서 발신하는 경우 사용하는 앱 비밀번호 |
| `SMTP_USER` | 발송 계정의 메일 클라이언트용 로그인 ID |
| `SMTP_PASSWORD` | 발송 계정의 앱 전용 비밀번호 |
| `SMTP_HOST` | 기본값 `smtp.daum.net` |
| `SMTP_PORT` | 기본값 `465`(TLS). 다른 포트는 STARTTLS 필수 |
| `SMTP_FROM` | 발송과 수신 계정이 다를 때만 입력하는 발신 허용 주소 |
| `SOLAPI_API_KEY` | Solapi SMS API Key. SMS 알림을 사용할 때만 Secret으로 입력 |
| `SOLAPI_API_SECRET` | Solapi SMS API Secret |
| `SOLAPI_SENDER` | Solapi에 등록한 문자 발신번호 |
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

문의는 서버에서 유효성, 개인정보 동의, 자동 입력 여부를 검사한 뒤 일반 텍스트 메일로 보냅니다. 협회 추천·정기클래스 문의는 관리자에 저장한 각 대표 메일과 휴대폰으로 보냅니다. 선택 강사를 지정하고 강사에게 정보 전달에 동의하면 해당 강사의 저장된 메일 주소와 휴대폰으로 우선 보냅니다. SMS 설정이 완료된 경우에만 Solapi로 문자 알림을 보내며, SMS가 일시 실패해도 이메일 접수는 유지됩니다. 자체 Node 서버의 접속 주소별 요청 제한은 인스턴스 메모리 기준 10분당 5회입니다. 여러 인스턴스로 운영하는 경우 호스팅 방화벽에서도 동일한 제한을 적용하고 신뢰하는 프록시 설정을 검토합니다. 문의 유형은 강사 매칭과 정기클래스 회원 두 가지이며 메일 제목으로 구분됩니다. 회원 문의에서는 소속이 선택 항목입니다. 강사 매칭의 희망 분야와 참여 대상은 선택 항목이며, 강사에게 문의 정보를 전달하는 동의는 강사를 직접 고른 경우에만 받습니다.

## 디자인 및 출처

- 색과 아치 모양은 협회 로고에서 가져왔습니다. 공유용 이미지는 `public/og.jpg`입니다.
- 사진은 이전 사이트에서 쓰던 것으로, AI로 생성한 예시 이미지입니다. 협회의 실제 수업 사진이나 특정 강사의 사진이 아니며 사이트에도 예시로 표시합니다. 실제 사진이 준비되면 같은 이름으로 교체합니다.
- [Motion Animate Web](https://github.com/BerkCanpolat/Motion-Animate-Web)의 스크롤 연동 방식을 참고해 코드는 새로 작성했습니다.
- [Motion](https://github.com/motiondivision/motion)으로 글자 색 채움, 정기클래스 가로 이동, 아치 그리기를 구현했습니다. 움직임 줄이기 설정을 지원합니다.
- 빌드할 때 [scripts/prerender.js](scripts/prerender.js)가 본문을 HTML로 미리 만들어 검색 엔진이 내용을 읽을 수 있습니다.
- [Wanted Sans](https://github.com/wanteddev/wanted-sans)는 [SIL OFL](public/wanted-sans-LICENSE.txt)이 적용되며 사이트에서 직접 제공합니다. 아이콘은 [Lucide](https://lucide.dev/)를 사용합니다.
