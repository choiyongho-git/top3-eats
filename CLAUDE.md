# CLAUDE.md

이 저장소의 전체 인수인계·규칙·명령어는 **`AGENTS.md`** 에 있습니다. 작업 전에 `AGENTS.md`를 먼저 읽어 주세요.
(Codex·Gemini·Cursor 등 다른 AI 도구도 같은 `AGENTS.md`를 읽습니다.)

## 핵심 요약

- **무엇**: **DIT — Decision in Three** ("실패 없는 맛집 3곳", 구 Top 3 Eats) — 지역·상황을 고르면 공개 출처로 교차 검증된 맛집 3곳을 보여 주는 정적 사이트 (빌드 도구 없음, 의존성 없음). 저장소 이름·Pages URL은 `top3-eats` 그대로.
- **파일**: `index.html` · `styles.css` · `src/app.js`(렌더·이벤트) · `src/select-top3.js`(순수 선별 로직) · `data/restaurants.json`(899곳) · `tests/*.test.js`(50개) · `AUDIT_LOG.md` · `data/README.md`(데이터 규칙).
- **브랜치**: `main`(수정 금지) / `redesign-top3`(현재 GitHub Pages 라이브) / `redesign-top3-v2`(3축·초간결 카드 리팩터, Pages 미연결).
- **3축 스키마**: 각 식당 `sources[]`에 `{axis, name, year, verified, sourceUrl}`. axis = `guide`(미쉐린·블루리본·아시아50·코릿) / `public`(백년가게·지자체 공식 명단) / `trend`(캐치테이블·식신·다이닝코드·네이버예약·방송/유튜브·흑백요리사). `awards[]`도 유지(호환). 3축/2축/단일 검증은 `axisVerificationLabel()`.
- **절대 금지**: 할루시네이션·추정 금지(모르면 `null`), 유료·로그인 DB 우회/캡차 우회 금지, 출처 URL 없는 인증 금지, 폐업 미확인 과거 명단 추가 금지, `main`·다른 저장소 수정 금지, 첫 화면 복잡화 금지, 외부 스크립트 금지.

## 명령어

```bash
cd /workspace/top3-eats
/workspace/.local/bin/node --test tests/*.test.js          # 테스트 (50개 전원 통과 필수)
python3 -m http.server 4173                                 # 로컬 미리보기
LD_LIBRARY_PATH=/workspace/_scratch/shlibs:/workspace/.local/sysroot/usr/lib/x86_64-linux-gnu \
  python3 /workspace/_scratch/top3v3/verify_v2.py           # Playwright 모바일 검증(375/390/430 × light/dark)
git push origin redesign-top3                               # 라이브 반영 (redesign-top3-v2는 Pages 미연결)
```

자세한 절차·체크리스트·배포 흐름은 `AGENTS.md` 6~9장을 보세요.
