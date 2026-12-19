# SIEGE R10.8 도트팩 합본 · 소스

다시 만들기 (Python 3, 원본 SIEGE-R10.8.html 필요):

    python3 apply_r108d.py SIEGE-R10.8.html SIEGE-R10.8-dotpack.html --music music

- apply_r108d.py : 원본의 고유 문자열을 바꾸고(정확히 1곳이 아니면 중단), 도트 팩과 r108d.js 를 끼워 넣음. --music 폴더의 march.ogg(전투)·siege.ogg(보스)로 음악 교체(타이틀 음악은 그대로).
- r108d.js : 게임 본문 끝에 붙는 덮어쓰기 코드(같은 이름 함수는 뒤에 있는 것이 이김).
- siege-dot-pack.js : 도트 팩 v1.1 (host 모드 추가: 게임이 직접 부르는 방식).
- dotpack-src/ : 도트 팩에서 바뀐 소스(98b-host.js 새 파일, 99-export.js).
- music/ : compose.py(작곡·녹음 스크립트, mido + FluidSynth + FluidR3_GM), 결과 march.ogg·siege.ogg, MIDI 원본.
  악기 음원: FluidR3_GM SoundFont © Frank Wen, MIT License (출시 크레딧에 표기).
- tools/ : Playwright 시험 도구(harness.js 공통, bench.js FPS, abtest.js 기능 끄고 비교, play.js 3직업 진행, smoke.js 120마리, swing.js 보스 휘두르기 소리, sandbox.js 격리 화면, walls.js 성벽, bossShot.js 보스 화면).
  예: node tools/bench.js /절대/경로/SIEGE-R10.8-dotpack.html

저장소: inwusruin-hue/makinggame 브랜치 claude/project-thread-lapn8h, 폴더 dotpack/ (src → node tools/build.js → dist/, r108/ 합본 도구).
