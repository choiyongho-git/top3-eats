# CLAUDE.md

이 저장소의 전체 인수인계·규칙·명령어는 **`AGENTS.md`** 에 있습니다. 작업 전에 `AGENTS.md`를 먼저 읽어 주세요.

## 핵심 요약

- **무엇**: **거르삼** ("광고 없이 거른 맛집 3곳", 구 DIT · Top 3 Eats) — 지역·상황을 고르면 공개 출처로 교차 검증된 맛집 3곳을 보여 주는 정적 사이트 (빌드 도구 없음, 의존성 없음). 저장소 이름·Pages URL은 `top3-eats` 그대로.
- **파일**: `index.html` · `styles.css` · `src/app.js` · `src/select-top3.js` · `src/map-lists.js` · `src/fallback-data.js` · `data/restaurants.json`(899곳, minify) · `data/georeusam-naver-maps.json`·`.csv`(권역별 네이버지도 모음 · 내 장소=저장함 `top3-saved` 연동) · `tests/*.test.js`(67개) · `AUDIT_LOG.md` · `data/README.md`.
- **브랜치**: `main`(수정 금지) / **`georeusam-final`**(현재 GitHub Pages 라이브 · `rjfm3.choiyongho.kr` 커스텀 도메인) / `redesign-top3-v2`(3축·초간결 카드 + 세부지역 교정).
- **3축 스키마**: 각 식당 `sources[]`에 `{axis, name, year, verified, sourceUrl}`. axis = `guide`(미쉐린·블루리본·아시아50·코릿) / `public`(백년가게·지자체) / `trend`(캐치테이블·식신·다이닝코드·네이버예약·방송/유튜브·흑백요리사). `awards[]`도 유지.
- **절대 금지**: 할루시네이션·추정 금지, 유료·로그인 DB 우회 금지, 출처 URL 없는 인증 금지, `main`·다른 저장소 수정 금지, 첫 화면 복잡화 금지, 외부 스크립트 금지.

## 명령어

```bash
cd /workspace/top3-eats
/workspace/.local/bin/node --test tests/*.test.js          # 테스트 전원 통과 필수
python3 -m http.server 4173                                 # 로컬 미리보기
git push origin georeusam-final                             # 라이브 반영 (Pages가 이 브랜치를 서빙)
```

자세한 절차·체크리스트·배포 흐름은 `AGENTS.md`를 보세요.
