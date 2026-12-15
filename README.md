# yac-worker-urls

유봇 UI 접속 좌표(공개 · 비밀 0). `youbot.html` 을 내려받아 열면 이 저장소를 읽어 현재 워커의 유봇 UI 로 이동합니다(첫 접속에 암호 설정 · 이후 로그인).

- `workers.txt` 워커 이름 목록 · `<워커>.txt` 그 워커의 UI 주소 한 줄
- 워커가 기동할 때마다 자동 갱신(mempute/yac-data-pipeline scripts/core/worker_urls.py)

## 워커 유실 복구 — 새 기계에서 이 한 줄(토큰·대칭키는 실행 중 숨김 입력)

```
curl -fsSL https://raw.githubusercontent.com/mempute/yac-reworker/main/reworker.sh -o ~/reworker.sh && bash ~/reworker.sh <워커> <소유자/저장소>
```
