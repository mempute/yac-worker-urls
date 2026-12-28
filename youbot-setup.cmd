@echo off
rem youbot-setup.cmd - 유봇 PC 도우미 설치 · 다시 띄우기 (TASK-11703 범위 5).
rem youbot.html 의 「도우미 설치」 단추가 공개 주소 저장소(mempute/yac-worker-urls)에서 이 파일을 내려받게 한다.
rem 사용자 손은 받은 이 파일을 한 번 실행하는 것뿐이다 - 그 뒤 허브 받기 → install_youbot_helper.ps1 → 시작 등록 ·
rem 5분 다시 띄우기 예약 · youbot-helper: 주소 등록 → 도우미 기동까지 사람 손 없이 간다. 이미 깔려 있으면 새 판 받기 + 다시 띄우기다(멱등).
rem 비밀 0 - 깃허브 로그인이 없는 PC 는 git 이 브라우저 로그인 창을 한 번 연다(Git Credential Manager).
chcp 65001 >nul
setlocal
set "HUB=%USERPROFILE%\yac-data-pipeline"
set "HUBURL=https://github.com/mempute/yac-data-pipeline"
where git >nul 2>nul
if errorlevel 1 (
  echo [youbot] git 설치 중 - winget
  winget install -e --id Git.Git --silent --accept-package-agreements --accept-source-agreements
  set "PATH=%PATH%;%ProgramFiles%\Git\cmd"
)
where python >nul 2>nul
if errorlevel 1 (
  echo [youbot] python 설치 중 - winget
  winget install -e --id Python.Python.3.12 --silent --accept-package-agreements --accept-source-agreements
)
if exist "%HUB%\.git" (
  git -C "%HUB%" pull -q --ff-only
) else (
  git clone "%HUBURL%" "%HUB%"
)
if not exist "%HUB%\scripts\pc\install_youbot_helper.ps1" (
  echo [youbot][FAIL] 허브 받기 실패 - 깃허브 로그인 뒤 이 파일을 다시 실행하세요
  pause
  exit /b 2
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%HUB%\scripts\pc\install_youbot_helper.ps1" -NoPrompt
echo [youbot] 끝 - 열려 있는 유봇 창이 도우미를 재면 스스로 도우미 화면으로 넘어갑니다.
timeout /t 5 >nul
