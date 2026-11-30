# 선정 비서실

김선정 님의 개인 웹 앱(PWA). 오피스 한 화면에서 네 파트를 오가며 오늘 챙길 일을 봅니다.

- **일정·알림** 🔔 — 일정(기본은 **이번 달만**, `전체`로 이후 일정까지) + 챙겨야 할 알림 체크
- **강의·업무** 🎤 — 다가오는 강의/업무와 강의별 준비 체크리스트
- **집·생활** 🏠 — 가족 행사·생일, 오늘 아이들 체크, 생활 할 일, 찌니 대시보드 바로가기
- **호주·메모** ✈️ — 2027년 2월 호주 여행 D-Day·타임라인, 준비 체크, 자유 메모장

## 폴더 구성

```
secretary-office/
  index.html          화면 뼈대 (헤더 · 탭 · 잠금 화면)
  styles.css          크림·베이지 톤 디자인
  js/data.js          처음 열 때 채우는 기본 일정·알림·체크리스트
  js/store.js         localStorage 저장/불러오기 (키: seonjeong.office.v1)
  js/lock.js          PIN 4자리 잠금 (해시로 확인, 기기당 1회)
  js/app.js           화면 그리기와 추가·체크·삭제 동작
  manifest.json       PWA 설정 (홈 화면에 추가)
  sw.js               오프라인 캐시
  assets/             office-map.png, sunnyk-icon.png, fonts/
  icons/              192 · 512 · maskable · apple-touch
```

## 잠금

- PIN은 **0613** 네 자리. (2026-11-30에 0718에서 변경)
- 코드에는 평문이 없고 `sha256('seonjeong-office:' + PIN)` 값만 있습니다.
- 한 번 풀면 `localStorage`의 `seonjeong.office.lock.v2`에 `ok`가 남아 그 기기에서는 계속 열립니다.
- PIN을 바꿀 때는 `js/lock.js`의 `PIN_SHA256`·`PIN_FALLBACK`과 함께 `FLAG_KEY`의 버전(`v2` → `v3`)을 올립니다. 그래야 예전 PIN으로 열어 둔 기기도 새 PIN을 다시 묻습니다.
- 화면 아래 **지금 잠그기**로 다시 잠글 수 있습니다.

## 저장

- 처음 열면 `js/data.js`의 기본 데이터가 `localStorage`로 복사되고, 그 뒤로는 추가·체크·삭제한 내용이 이 기기에 남습니다.
- 이미 열어 둔 기기의 저장본에는 `js/store.js`의 마이그레이션(`migrations`)이 한 번 돌아, 기본값에서 뺀 항목만 정리합니다(2026-11-30: 메일에서 온 기본 알림 `r1`·`r4` 제거). 사용자가 추가한 항목·체크 상태·메모는 건드리지 않습니다.
- 기기마다 저장소가 따로라서 폰과 태블릿의 체크 상태는 서로 동기화되지 않습니다. (찌니 대시보드처럼 서버 동기화가 필요하면 Supabase를 붙이면 됩니다.)

## 검색 노출 차단

- `index.html`에 `<meta name="robots" content="noindex, nofollow">`가 있습니다.

## 폰·태블릿에 앱처럼 설치

1. 브라우저에서 주소를 연 뒤 PIN을 한 번 풀어 둡니다.
2. **Android(갤럭시)** — Chrome 오른쪽 위 ⋮ → **홈 화면에 추가** → 설치
3. **태블릿** — 같은 방법. 아이패드는 Safari 공유 → **홈 화면에 추가**

## 로컬에서 열어 보기

```bash
cd secretary-office
python3 -m http.server 8099
# 브라우저에서 http://localhost:8099
```

서비스 워커는 `localhost`나 HTTPS에서만 동작합니다. 파일을 더블클릭해 `file://`로 열면 잠금·저장은 되지만 오프라인 캐시는 동작하지 않습니다.

## 배포 (GitHub Pages)

찌니 대시보드와 같은 방식입니다.

```bash
cd secretary-office
git init -b main
git remote add origin https://github.com/<계정>/<저장소>.git
git add -A && git commit -m "선정 비서실"
git push -u origin main
```

GitHub 저장소 → Settings → Pages → Source: **Deploy from a branch / main / (root)** 로 지정하면
`https://<계정>.github.io/<저장소>/` 에서 열립니다.
아이콘·지도 이미지 경로가 모두 상대 경로라 하위 폴더 배포에서도 그대로 동작합니다.

## 확인한 것 (2026-11-30)

- 메일(Gmail)에서 온 기본 알림 2건(업비트 BLUR·Claude Pro/Google One)을 기본값에서 제거, 이미 열어 둔 기기 저장본에서도 마이그레이션으로 1회 정리 — 사용자 추가 알림·체크·메모는 유지 확인
- 일정·알림 탭 `SCHEDULE · 일정`을 기본 **이번 달**(오늘 기준 연·월, 기간 일정은 겹치면 포함)만 표시하고 `이번 달 / 전체` 칩으로 전환, 오피스 `일정·알림` 숫자도 이번 달 기준으로 변경 — 캐시 `seonjeong-office-v4`
- 비밀번호를 `0718` → `0613`으로 변경(잠금 키 `v2`, 캐시 `seonjeong-office-v3`). `0718` 거절·`0613` 잠금 해제 확인

- 390px(모바일) · 1024px(태블릿)에서 오피스와 네 탭 모두 가로 넘침 없음
- PIN 오답 → 잠금 유지 · 정답 → 열림 · 새로고침 후에도 열림 유지
- 일정 추가/완료/삭제, 알림 추가, 강의 체크리스트 추가·체크, 아이 체크, 생활 할 일, 호주 준비, 메모 추가/삭제 동작
- 지도 핀 4개 → 해당 탭으로 이동
- 스크린샷: `../secretary-office-shots/`
