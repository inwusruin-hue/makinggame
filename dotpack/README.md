# SIEGE 도트 에셋 팩 v1.0 (`siege-dot-pack.js`)

한 파일짜리 도트 그림 모듈입니다. 외부 그림 파일 없이 코드가 도트를 직접 찍어 캔버스로 만듭니다.
그릴 때는 항상 `imageSmoothingEnabled = false` + 정수 좌표 + 정수배 확대라서 뭉개지지 않습니다.

## 들어 있는 것

| 항목 | 수량 |
|---|---|
| 몬스터 체형 | 25종 (고블린·오크·해골병·데몬·데빌·지옥견·어보미네이션·가고일·네크로맨서·망령 기사·트롤·구울·미노타우르스·리자드맨·거미 괴수·골렘·늑대인간·암흑 기사·광신도·오우거·좀비·미라·하피·포자 괴인·박쥐 악마) |
| 갈아 끼우는 파츠 | 무기 15 · 방패 6 · 어깨 5 · 투구 4 (체형마다 맞는 것만) |
| 속성 팔레트·오라 | 14종 (화염·빙결·뇌전·맹독·암흑·신성·대지·혈기·비전·공허·질풍·용암·영혼·역병) + 무속성 |
| 이름 붙은 몬스터 목록 | **3,420종** (정예 포함 6,840종) |
| 가능한 조합 전체 | 56,730가지 (체형 × 장비 모양 1,891 × 속성 15 × 정예) |
| 몬스터 동작 | 걷기 8 (왼발·오른발 교차) · 대기 4 · 공격 6 · 방패 막기 2 · 피격 2 · 쓰러짐 4 |
| 레이드 보스 | 12종: 거신 타이탄, 흑철군주, 칠흑의 일곱 왕(염왕·빙왕·뇌왕·독왕·골왕·혈왕·공허왕), 망령왕, 홍염룡, 흑요룡 |
| 보스 동작 | 대기 4 · 걷기 8 · 공격 8 (준비→들어올림→멈춤→휘두르기 잔상→충격파→회수) · 필살 6 · 피격 2 · 쓰러짐 6 |

이름·모습은 전부 오리지널입니다. 다른 작품의 캐릭터 이름이나 그림을 쓰지 않았습니다(분위기만 참고).

## 파일

- `siege-dot-pack.js` — 모듈 본체 (약 290KB, 외부 의존 없음)
- `siege-dot-pack-viewer.html` — 3,420종 목록·조합기·보스를 직접 넘겨 보는 페이지 (팩이 안에 들어 있음, 더블클릭으로 열림)
- `SIEGE-R10.4-dotpack.html` — R10.4에 팩을 붙여 둔 시험판 (바로 실행해 볼 수 있음)
- `previews/` — 미리보기 이미지 (표지, 체형 25, 속성 15, 장비 조합·정예, 동작 프레임, 보스 12, 보스 공격 프레임, 게임 화면)
- `tools/inject.js` — 게임 HTML 끝에 팩을 넣어 주는 도구
- `source.zip` — 원본 코드(src)와 도구(tools)

## R10.x에 꽂기

### 방법 1 — 도구로 (권장)
```
node tools/inject.js SIEGE-R10.8.html
```
→ `SIEGE-R10.8-dotpack.html` 이 생깁니다. 이미 팩이 들어 있으면 새 버전으로 바꿉니다.

### 방법 2 — 손으로
게임 HTML 맨 끝 `</html>` 바로 앞에 아래를 붙입니다.
```html
<script id="siege-dot-pack">( siege-dot-pack.js 내용 전체 )</script>
```

### 붙이면 자동으로 일어나는 일
게임이 다 뜬 뒤(`bestiary102`가 100칸 채워진 뒤) 스스로 연결합니다.

1. **몬스터 100칸 교체** — `bestiary102`의 10종족 × 10단계를 팩 도트로 바꿉니다. 걷기 8프레임, 왼쪽 보기, 발 = 그림 아래 가운데에서 6px 위 (R10 규칙 그대로).
2. **상태별 동작** — `drawArmy`의 두 줄을 고쳐서 몬스터 상태에 맞는 그림을 고릅니다.
   - 공격 준비(`wind`) → 휘두르기 프레임이 차례로 진행되고, `wind`가 0이 되는 순간(실제 타격)에 맞춰 내려칩니다.
   - 방패로 막음(`block`) → 막기 포즈, 맞음(`flash`) → 움찔, 기절(`stun`) → 피격 포즈, 멈춤 → 대기.
   - 정예는 1.27배로 다시 찍은 그림을 써서 확대로 뭉개지지 않습니다.
3. **시련 보스 교체** — `boss101`을 고쳐서 시련 보스를 팩 레이드 보스로 그립니다.
   - 순서: 5웨이브 거신 타이탄 → 10 염왕 → 20 빙왕 → 25 뇌왕 → 35 독왕 → … , 15웨이브마다 큰 보스(홍염룡 → 흑철군주 → 흑요룡 → 거신 타이탄, 1.15배).
   - 벽 부수기 준비 동작 → 내려찍기(충격파), 돌진 준비 → 필살 동작, 약점 노출 → 휘청 포즈, 맞으면 흰 번쩍임.
4. **거신(타이탄 줄)** — 레이드 보스 그림을 0.62배로 다시 찍어 일반 웨이브의 거신으로 씁니다.

고칠 자리를 못 찾으면 그 부분만 건너뛰고 원래 그림을 그대로 둡니다. 게임이 멈추지 않습니다.
그림은 백그라운드(워커)에서 구워서 화면이 끊기지 않습니다. 워커가 막힌 환경이면 화면 틈틈이 6ms씩 나눠 굽습니다.

### 확인·설정
```js
SiegeDotPack.r10.status()     // { skinsReady: 100, patched: ['pose','size','bossAura','boss','bossFlash'], worker: true, log: [] }
SiegeDotPack.r10.uninstall()  // 원래 그림으로 되돌리기
```
- 자동 연결 끄기: 팩보다 먼저 `window.SIEGE_DOT_PACK_MANUAL = true` → 나중에 `SiegeDotPack.r10.install()`
- 설정 바꾸기: 팩보다 먼저 `window.SIEGE_DOT_PACK_R10 = { titanSize: .62, bossSize: 1, bigBossSize: 1.15, boss: true, pose: true, rows: [...] }`
  - `rows`: 10줄 × 10칸 배치표를 직접 바꿀 수 있습니다 (`SiegeDotPack.r10.rows` 참고). 칸 하나 = `{ body, weapon, shield, shoulder, helm, element }` 또는 `{ boss: 'titan' }`.

### R10.4 기본 배치표 (줄 = 종족, 칸이 클수록 뒤 웨이브)

| 줄 | R10 종족 | 팩 몬스터 |
|---|---|---|
| 0 | 고블린 | 고블린 10가지 장비 (앞 2칸 무속성 → 대지·화염·맹독·빙결·뇌전·역병·암흑·용암) |
| 1 | 비행수 | 하피·박쥐 악마 번갈아 (질풍·혈기·뇌전·암흑·빙결·화염·비전·공허) |
| 2 | 오크 | 방패 든 오크 10가지 (막기 동작이 R10 방어 판정과 맞물림) |
| 3 | 공성대 | 오우거·트롤·골렘 |
| 4 | 타이탄 | 레이드 보스 10종을 0.62배로 (거신·흑철군주·일곱 왕·망령왕) |
| 5 | 흑마법사 | 네크로맨서·광신도·데빌·미라·포자 괴인 (지팡이·낫) |
| 6 | 돌진수 | 지옥견·늑대인간·미노타우르스 |
| 7 | 저격수 | 리자드맨(창·삼지창)·데빌·거미 괴수 |
| 8 | 해골병 | 해골병·좀비·구울·미라 |
| 9 | 심연 기사 | 암흑 기사·망령 기사·데몬·가고일·어보미네이션 |

## 다른 곳에서 쓰기 (API)

```js
const P = SiegeDotPack;

// 몬스터 하나 (즉시 굽기, 1프레임 약 0.5ms)
const orc = P.monster({ body: 'orc', weapon: 'axe', shield: 'round', element: 'fire', elite: true });
const g   = P.monster(1234);              // 목록 번호
const h   = P.monster('화염 오크 도끼병');  // 목록 이름

// 그리기: (x, y) = 발 위치(화면 px). 기본 2배, flip:true 면 오른쪽 보기
P.draw(ctx, orc, 'attack', orc.frameAt('attack', t, false), x, y, { flip: false, alpha: 1, flash: 0 });

// 보스
const boss = P.boss('titan');               // 크기 바꾸기: P.boss('titan', { size: 1.2 })
P.draw(ctx, boss, 'attack', boss.frameAt('attack', t, false), x, y);

// 미리 굽기 (백그라운드, 화면 안 끊김)
await P.prepare([0, 1, 2, { boss: 'firedragon' }], { progress: (done, all) => {} });

// 목록
P.stats();                                   // { catalog: 3420, catalogWithElite: 6840, combos: 56730, ... }
P.catalog();                                 // [{ id, name, body, weapon, shield, shoulder, helm, element, tier, code }, ...]
P.filter({ body: 'skeleton', element: ['fire', 'frost'] });
P.random(seed, { size: 'L' });

// 스프라이트 시트 한 장 + 좌표표
const { canvas, meta } = P.sheet(orc, { scale: 2 });   // 줄 = 동작, 칸 = 프레임, meta.anchor = 발 위치
```

- 동작 이름: 몬스터 `walk idle attack block hurt die`, 보스 `idle walk attack special hurt die`
- 기본 초당 프레임: `P.FPS` (걷기 10, 대기 6, 공격 12, 막기 8, 피격 10, 쓰러짐 8, 필살 10)
- 스프라이트 정보: `sp.stand`(키, 도트), `sp.height`(키, 화면 px), `sp.counts`, `sp.frameAt(동작, 초, 반복여부)`
- 노드(node)·워커에서는 `P.bake.monster(...)`, `P.bake.boss(...)`로 RGBA 원본을 받을 수 있습니다.

## 그림 규칙

- 1도트 = 화면 2px (몬스터 키 약 70~116px, 보스 키 약 370~480px)
- 기본 방향은 왼쪽 보기, 발 기준점은 그림 아래 가운데
- 외곽선 1도트, 뒤쪽 테두리에 속성 색 림라이트, 명암은 색상 이동 팔레트(그림자는 차갑게, 밝은 곳은 따뜻하게)
- 레이어 순서: 뒤 이펙트 → 망토 → 먼 팔 → (무기) → 다리 → 몸통 → 머리 → 가까운 팔·어깨 → 손 → 앞 이펙트

## 시험 결과 (R10.4)

- 게임이 뜬 뒤 약 1.2초 만에 몬스터 100칸 교체 완료, 고칠 자리 5곳 모두 찾음, 오류 0
- 몹 60마리 화면 그리기 시간: 팩 켬 5.39ms / 끔 5.38ms (차이 없음)
- 보스 한 명 굽기 약 0.4~0.6초 (워커에서, 화면 안 끊김). 첫 시련 보스 2명과 15웨이브 보스는 미리 구워 둠

## 알려진 한계

- R10.8 파일은 받지 못해 R10.4 기준으로 맞췄습니다. R10.8에서 `drawArmy`/`boss101` 줄이 바뀌었으면 그 부분만 건너뜁니다 (`r10.status().log`에 표시).
- R10은 몬스터가 죽는 순간 바로 사라지므로 쓰러짐 동작은 자동 연결에서 쓰지 않습니다 (API로는 사용 가능).
- 보스 공격 연결은 R10.4의 `wind`(준비)·`rush`(돌진)·`weak`(약점) 값을 기준으로 합니다.

## 다시 만들기

```
cd dotpack/tools
node build.js        # dist/siege-dot-pack.js + dist/siege-dot-pack-viewer.html
node shots.js        # dist/previews/*.png (Playwright 필요)
```
