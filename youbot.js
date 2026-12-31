/* 유봇 입구 동작 코드 — youbot.html(PC 껍데기)이 공개 주소 저장소에서 매번 최신을 읽어 실행한다
   (관제 직접 수행 2026-12-11 22:2x · 사용자 결정 「youbot.html 이 변경될 경우도 자동으로 반영되게」).
   저장소 자리: projects/youbot-ui/static/youbot.js → 워커 기동 시 공개 저장소(mempute/yac-worker-urls)로 발행.
   계약: window.youbotRun(repo, ctx) — ctx = { $, status, raw, showForm, cache }. 공개 저장소의 workers.txt·<워커>.txt 를
   읽어 1대면 바로 이동, 여럿이면 목록. 게이트웨이에는 생사 확인(no-cors · 내용을 못 읽는다)과 이동만 한다. 비밀 0.
   TASK-10637: 접속이 안 되면 「기계 응답 없음 — 복구 중」 을 보이고 사전 간격으로 주소부터 다시 읽어 붙는다. 이 화면을
   PC 도우미(scripts/pc/youbot_helper.py · 127.0.0.1)가 열었으면 복구 진행 줄과 기계 명령 단추를 함께 보인다. 숨김 입력
   값은 도우미에게만 한 번 보내고 저장하지 않는다. 값(간격·문면)의 원천은 config/youbot_helper.yml 한 벌이다.
   TASK-11703(결코 멈추지 않는 유봇): ① 발화창 — 워커가 없어도 받는다. 도우미 화면이면 도우미가 사전 문면 + 실측값으로
   답하고(LLM 0), 도우미가 없으면 이 창의 세션 칸에 순서대로 쌓았다가 도우미 · 워커가 서면 넘긴다(잃는 발화 0 · 비밀 모양은
   쌓지 않는다). ② 도우미 생사를 127.0.0.1 /ping 으로 재고, 없으면 「도우미 설치 · 다시 띄우기」 단추 하나를 보인다 —
   누르면 youbot-helper: 로 다시 띄워 보고, 그래도 없으면 설치 파일(youbot-setup.cmd)을 내려받게 한다. 도우미가 서면
   스스로 도우미 화면으로 넘어간다. ③ 워커가 서면 쌓인 발화를 #carry 로 워커 화면에 넘긴다(app.js 가 순서대로 보낸다).
   TASK-11707(PC 파워쉘 칸 · 설계안 TERMINAL-TAB-JUPYTERLAB-20261228.md 6-2절): 도우미가 연 화면(127.0.0.1 · 화면 열쇠)에서만
   세로 줄에 「파워쉘」 칸을 세운다 — 칸은 이 PC 파일(youbot.js · 도우미가 PC 사본으로 내준다)이 직접 그리고(틀 0), 길은
   youbot.html 이 도우미 화면에서만 넘기는 ctx.helper.ps 다(워커가 내려준 화면 app.js 는 이 길을 모른다). 「일반」 · 「관리자」 를
   같이 열 수 있고, 연 칸은 닫지 않고 숨긴다 · 유휴 닫기 없음(시계 0) · 다시 열면 도우미에 살아 있는 칸(/ps/state)에만 다시
   붙는다(관리자 칸을 새로 띄우지 않으니 확인 창도 다시 뜨지 않는다). 발화창(대화)은 이 칸에 글을 넣지 않는다. 화면 열쇠는
   도우미가 화면에 넣은 것을 127.0.0.1 연결에만 싣고 화면 · 저장 칸에 남기지 않는다.
   TASK-11828(파워쉘 문 칸 · 사건 PLN-81892): 여는 길(파일 · 깃허브 판 · 도우미 주소 · 틀 안)과 상관없이 「파워쉘」 칸은 늘 선다.
   도우미 좌표가 없는 화면에서는 그 칸이 「문」이다(psDoor) — 누르면 /ping 을 재어 살아 있으면 도우미 화면(#ps)으로 붙고,
   죽어 있으면 칸 안 「도우미 띄우기」 단추가 youbot-helper:start 로 띄운 뒤 사전 간격으로 /ping 을 재어 살아나면 저절로 붙으며,
   사전 시한 안에 살아나지 않으면 설치 파일을 내려받게 한다. 문은 셸 연결을 갖지 않는다 — 실제 셸은 여전히 도우미가 열쇠 · 출처
   (127.0.0.1)를 확인한 psTab 뿐이다.
   TASK-11827(PLN-81882 · 파일로 연 입구에 파워쉘 칸이 없다): 종전에는 도우미 생사를 워커가 모두 죽었을 때만 재서, 파일로
   연 youbot.html 은 워커가 서 있으면 곧장 워커로 넘어가 도우미 화면(칸이 서는 유일한 자리)에 닿지 못했다. 이제 도우미 화면이
   아니면 맨 먼저 /ping 을 한 번 재어 ① 살아 있으면 도우미 화면 #ps(문 칸 join 과 같은 자리 — 워커로 곧장 떠나지 않고 칸을
   연다)로 넘기고 ② 없으면 HELPER_DOWN 한 줄 + 「도우미 설치 · 다시 띄우기」 단추를 보인다(조용한 빠짐 0) — 파일로 연
   화면(file:)에서는 그 줄이 보이도록 워커 1대여도 곧장 넘어가지 않고 단추로 고른다. 열쇠 · 출처 지킴 불변. */
(function () {
  "use strict";
  var VERSION = "2026-12-31.1";
  /* launcher_wake_*(TASK-11828 문 칸 — 띄운 뒤 /ping 간격 · 설치 파일로 넘어가는 시한)는 아직 사전(config/youbot_helper.yml)에
     없는 화면 기본값이다 — 사전에 실리면 youbot_launcher.json 이 그 값으로 덮는다(loadCfg). */
  var CFG = { launcher_retry_sec: 10, launcher_probe_timeout_sec: 8, launcher_down_text: "기계 응답 없음 — 복구 중", helper_port: 8799,
              launcher_wake_poll_sec: 3, launcher_wake_limit_sec: 20 };
  var LOST = "PC 도우미가 응답하지 않습니다 — 아래 「도우미 설치 · 다시 띄우기」 단추 하나로 다시 띄웁니다(5분 안에 윈도가 스스로 다시 띄우기도 합니다).";
  var HELPER_DOWN = "PC 도우미가 떠 있지 않아 파워쉘 칸이 없습니다 — 아래 「도우미 설치 · 다시 띄우기」 단추를 누르면 띄웁니다(처음이면 받은 youbot-setup.cmd 를 한 번 실행).";
  var HELD = "PC 도우미가 꺼져 있어 지금은 받아 두기만 합니다({n}번째) — 도우미나 워커가 서면 순서대로 넘깁니다.";
  var SECRET = "비밀 값으로 보이는 글자가 있어 쌓지 않았습니다 — 토큰 · 암호구는 숨김 칸에 넣어 주세요.";
  var SHELF = "youbot.shelf";
  var PS = {
    tab: "파워쉘", back: "대화", close: "닫기",
    modes: [["user", "일반"], ["admin", "관리자"]],
    hint: "이 PC 의 파워쉘입니다 — 쓰지 않아도 닫지 않습니다. 「관리자」 는 처음 열 때 윈도 확인 창이 한 번 뜹니다.",
    plain: "터미널 부품(xterm.js)이 없어 글 칸으로 엽니다",
    lost: "파워쉘 연결이 끊겼습니다 — 칸을 다시 누르면 도우미가 살아 있는 같은 파워쉘에 다시 붙습니다",
    // 문 칸(TASK-11828) — 도우미 좌표가 없는 화면
    probing: "PC 도우미를 찾는 중…",
    joining: "PC 도우미가 살아 있습니다 — 도우미 화면의 파워쉘로 붙습니다…",
    dead: "PC 도우미가 꺼져 있습니다 — 「도우미 띄우기」 를 누르면 띄우고, 살아나면 저절로 파워쉘로 붙습니다.",
    wake: "도우미 띄우기",
    waking: "도우미를 띄우는 중 — {n}초마다 살아났는지 잽니다…",
    nostart: "도우미가 살아나지 않았습니다(주소 등록 없음) — 설치 파일(youbot-setup.cmd)을 받았습니다. 한 번 실행하면 저절로 붙습니다."
  };
  var timer = null, panelTimer = null, helperTimer = null;

  function fetchText(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error(r.status === 404 ? "파일 없음(" + url.split("/").pop().split("?")[0] + ")" : "HTTP " + r.status);
      return r.text();
    });
  }
  function isUiUrl(u) { return /^https:\/\/[A-Za-z0-9.-]+(:\d+)?\/[A-Za-z0-9_\/.-]*$/.test(u); }
  function el(tag, text) { var e = document.createElement(tag); if (text) e.textContent = text; return e; }
  function helperKey() { try { return sessionStorage.getItem("youbot_helper_key") || ""; } catch (e) { return ""; } }
  function onHelper() { return location.hostname === "127.0.0.1" && !!helperKey(); }
  function helperUrl(p) { return "http://127.0.0.1:" + CFG.helper_port + (p || "/"); }
  /* 비밀 모양(토큰 접두 · 긴 무작위 덩이) — 도우미 쪽 판정(scripts/mask_secrets.py)의 앞단 거름이다. */
  function looksSecret(t) { return /(ghp_|gho_|ghs_|github_pat_|sk-ant-|xox[abp]-|AKIA)[A-Za-z0-9_-]{6,}|[A-Za-z0-9+\/_=-]{40,}/.test(t); }

  // ── 쌓아 두기(도우미가 없을 때 · 이 창의 세션 칸) ──
  function shelf() { try { return JSON.parse(sessionStorage.getItem(SHELF) || "[]") || []; } catch (e) { return []; } }
  function shelve(list) { try { sessionStorage.setItem(SHELF, JSON.stringify(list)); } catch (e) { /* 칸이 없으면 화면 줄로만 */ } }
  function carryHash(list) { return list.length ? "#carry=" + encodeURIComponent(JSON.stringify(list)) : ""; }

  function loadCfg(repo, raw, cache) {
    return fetchText(raw(repo, "youbot_launcher.json")).then(function (t) {
      if (cache) cache.put("youbot_launcher.json", t);
      return t;
    }).catch(function () { return cache ? cache.get("youbot_launcher.json") : ""; }).then(function (t) {
      try { var got = JSON.parse(t || "{}"); Object.keys(CFG).forEach(function (k) { if (got[k]) CFG[k] = got[k]; }); } catch (e) { /* 기본값 */ }
    });
  }
  /* 생사 — 다른 출처라 응답 내용은 못 읽고 「닿았는가」 만 안다(5xx 구분은 도우미가 잰다). */
  function probe(url) {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, CFG.launcher_probe_timeout_sec * 1000);
    return fetch(url, { mode: "no-cors", cache: "no-store", signal: stop.signal })
      .then(function () { clearTimeout(t); return true; }, function () { clearTimeout(t); return false; });
  }
  /* PC 도우미 생사 — /ping 은 내용 0 · 열쇠 불요(scripts/pc/youbot_helper.py). */
  function pingHelper() {
    var url = helperUrl("/ping");
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 3000);
    return fetch(url, { cache: "no-store", signal: stop.signal })
      .then(function (r) { clearTimeout(t); return r.ok; }, function () { clearTimeout(t); return false; });
  }
  /* 깃허브가 답하지 않으면 마지막으로 읽은 사본(껍데기 cache)으로 붙는다 — 장애 줄 github_down. */
  function readOne(repo, raw, cache, name) {
    return fetchText(raw(repo, name)).then(function (t) { if (cache) cache.put(name, t); return t; }, function (e) {
      var kept = cache ? cache.get(name) : "";
      if (kept) return kept;
      throw e;
    });
  }
  function readList(repo, raw, cache) {
    return readOne(repo, raw, cache, "workers.txt").then(function (txt) {
      var names = txt.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!names.length) throw new Error("workers.txt 가 비어 있습니다 — 워커가 아직 주소를 발행하지 않았습니다.");
      return Promise.all(names.map(function (n) {
        return readOne(repo, raw, cache, n + ".txt").then(function (u) { return { name: n, url: u.trim() }; });
      }));
    }).then(function (list) {
      list = list.filter(function (w) { return isUiUrl(w.url); });
      if (!list.length) throw new Error("읽을 수 있는 워커 주소가 없습니다.");
      return Promise.all(list.map(function (w) { return probe(w.url).then(function (up) { w.up = up; return w; }); }));
    });
  }

  // ── 발화창(껍데기 · 도우미 화면 공통) ──
  function talkBox($, onSay) {
    var box = document.getElementById("talk");
    if (box) return box;
    box = el("div"); box.id = "talk"; $("workers").parentNode.appendChild(box);
    box.appendChild(el("h1", "유봇에게 말하기"));
    var log = el("div"); log.className = "muted"; log.style.cssText = "white-space:pre-wrap;max-height:220px;overflow:auto;margin:6px 0";
    var row = el("div"), input = el("input"), go = el("button", "보내기");
    row.className = "row"; input.type = "text"; input.autocomplete = "off"; input.spellcheck = false; input.style.flex = "1";
    input.placeholder = "워커가 없어도 받습니다 — 예: 상태 · 옮겨 · 기다려 · 1.2.3.4 포트 22";
    row.appendChild(input); row.appendChild(go);
    box.appendChild(log); box.appendChild(row);
    function fire() {
      var t = input.value.trim();
      if (!t) return;
      input.value = "";
      onSay(t);
    }
    go.onclick = fire;
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") fire(); });
    box.log = function (lines) { log.textContent = lines.join("\n"); log.scrollTop = log.scrollHeight; };
    return box;
  }
  function shellSay($, t) {
    var box = document.getElementById("talk"), lines = box && box.lines ? box.lines : [];
    lines.push("나: " + (looksSecret(t) ? "(비밀 모양 — 쌓지 않음)" : t));
    if (looksSecret(t)) {
      lines.push("유봇 창: " + SECRET);
    } else {
      var list = shelf(); list.push({ text: t, at: Date.now() }); shelve(list);
      lines.push("유봇 창: " + HELD.replace("{n}", list.length));
    }
    box.lines = lines; box.log(lines.slice(-40));
  }

  // ── 도우미 설치 · 다시 띄우기(껍데기에서만 · 단추 하나) ──
  /* 설치 파일(youbot-setup.cmd)을 공개 저장소에서 받아 내려받게 한다 — installButton · 문 칸(psDoor) 한 벌. */
  function fetchSetup(repo, raw, note, done) {
    var url = raw(repo, "youbot-setup.cmd");
    fetch(url, { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (body) {
      var a = el("a");
      a.href = URL.createObjectURL(new Blob([body.replace(/\r?\n/g, "\r\n")], { type: "application/octet-stream" }));
      a.download = "youbot-setup.cmd"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      note.textContent = done;
    }).catch(function (e) { note.textContent = "설치 파일 받기 실패: " + e.message; });
  }
  function installButton($, repo, raw) {
    var b = document.getElementById("helper-install");
    if (b) { b.hidden = false; return b; }
    var wrap = el("div"); wrap.className = "row";
    b = el("button", "도우미 설치 · 다시 띄우기"); b.id = "helper-install";
    var note = el("span", "PC 도우미가 꺼져 있으면 다시 띄우고, 없으면 설치 파일을 받습니다 — 받은 파일을 한 번 실행하면 끝입니다.");
    note.className = "muted";
    wrap.appendChild(b); wrap.appendChild(note);
    $("workers").parentNode.appendChild(wrap);
    b.onclick = function () {
      location.href = "youbot-helper:start";      // 깔려 있으면 윈도가 도우미를 띄운다(install_youbot_helper.ps1 이 등록)
      setTimeout(function () {
        pingHelper().then(function (alive) {
          if (alive) return;
          fetchSetup(repo, raw, note, "받은 youbot-setup.cmd 를 한 번 실행해 주세요 — 도우미가 서면 이 화면이 스스로 넘어갑니다.");
        });
      }, 4000);
    };
    return b;
  }
  function watchHelper(go) {
    clearInterval(helperTimer);
    helperTimer = setInterval(function () { pingHelper().then(function (alive) { if (alive) { clearInterval(helperTimer); go(); } }); },
                              CFG.launcher_retry_sec * 1000);
  }

  // ── PC 도우미 화면(도우미가 연 페이지에서만) ──
  function api(path, body) {
    var url = "/api/" + path;
    return fetch(url, { method: body ? "POST" : "GET", headers: { "X-Youbot-Key": helperKey(), "Content-Type": "application/json" },
                        body: body ? JSON.stringify(body) : undefined, cache: "no-store" }).then(function (r) { return r.json(); });
  }
  function field(box, label, hidden) {
    var l = el("label", label), i = el("input");
    i.type = hidden ? "password" : "text"; i.autocomplete = "off"; i.spellcheck = false;
    box.appendChild(l); box.appendChild(i);
    return i;
  }
  function panel($, manage) {
    var box = document.getElementById("helper");
    if (box) return;
    box = el("div"); box.id = "helper"; $("workers").parentNode.appendChild(box);
    box.appendChild(el("h1", "기계 관리"));
    var state = el("div"), worker = field(box, "워커 이름"), host = field(box, "ssh 호스트 (새 기계·이관·재구축)"), port = field(box, "ssh 포트");
    var token = field(box, "깃허브 토큰 (새 기계에만 · 화면과 로그에 남지 않습니다)", true);
    var pass = field(box, "암호구 (새 기계에만 · 화면과 로그에 남지 않습니다)", true);
    var rl = el("label"), retire = el("input"); retire.type = "checkbox";
    rl.appendChild(retire); rl.appendChild(document.createTextNode(" 이관 뒤 옛 기계 삭제까지")); box.appendChild(rl);
    var row = el("div"), msg = el("div"), meter = el("div"), log = el("pre"); row.className = "row"; msg.className = "muted"; meter.className = "muted";
    log.style.cssText = "max-height:260px;overflow:auto;font-size:12px;white-space:pre-wrap";
    worker.value = "vast1";
    [state, meter, row, msg, log].forEach(function (e) { box.appendChild(e); });
    function send(body) {
      body.token = token.value; body.passphrase = pass.value;
      return api("command", body).then(function (r) {
        if (r.confirm) {
          if (window.confirm(r.confirm + "\n\n진행할까요?")) return send({ confirm_id: r.confirm_id });
          msg.textContent = "취소했습니다."; return;
        }
        token.value = ""; pass.value = "";
        msg.textContent = r.error || r.line || "";
      }).catch(function () { msg.textContent = LOST; });
    }
    [["restart", "워커 다시 띄우기"], ["enroll", "새 기계 편입"], ["rebuild", "삭제 후 재구축"], ["migrate", "이관"]].forEach(function (c) {
      var b = el("button", c[1]); if (c[0] !== "restart") b.className = "ghost";
      b.onclick = function () {
        send({ name: c[0], worker: worker.value.trim(), host: c[0] === "restart" ? "" : host.value.trim(),
               port: c[0] === "restart" ? "" : port.value.trim(), retire: c[0] === "migrate" && retire.checked });
      };
      row.appendChild(b);
    });
    // 발화창 — 도우미가 답한다(사전 문면 + 실측값). 숨김 칸 값은 같은 요청에 한 번만 싣고 지운다.
    var talk = talkBox($, function (t) {
      api("say", { text: t, token: token.value, passphrase: pass.value }).then(function () { token.value = ""; pass.value = ""; draw(); })
        .catch(function () { msg.textContent = LOST; });
    });
    var carrying = false;
    function draw() {
      api("state").then(function (s) {
        state.textContent = (s.workers || []).map(function (w) {
          var lad = (s.ladder || {})[w.name] || {};
          return w.name + " — " + w.phase + (lad.rung ? " · 사다리 " + lad.rung + "(" + lad.name + ")" : "") +
            (w.busy && w.busy !== "감시" ? " · " + w.busy + " 중" : "") + (w.why ? " · " + w.why : "") +
            (w.todo ? "\n사람 할 일: " + w.todo : "");
        }).join("\n");
        state.style.whiteSpace = "pre-wrap";
        meter.textContent = (s.meter && s.meter.line ? s.meter.line : "") + (s.outbox && s.outbox.length ? " · 받아 둔 발화 " + s.outbox.length + "건" : "");
        log.textContent = (s.lines || []).map(function (l) { return l.worker + "  " + l.text; }).join("\n");
        talk.log((s.chat || []).map(function (c) { return (c.who === "사용자" ? "나: " : "유봇 창: ") + c.text; }));
        // 워커가 섰고 받아 둔 발화가 있으면 순서대로 워커 화면에 넘긴다(L5 · 관리 화면에서는 머문다).
        var up = Object.keys(s.up || {});
        if (!manage && !carrying && up.length && s.outbox && s.outbox.length) {
          carrying = true;
          var list = s.outbox.slice(), url = s.up[up[0]];
          api("carried", { n: list.length }).then(function () { location.href = url + carryHash(list); });
        }
      }).catch(function () { state.textContent = LOST; });
    }
    draw(); clearInterval(panelTimer); panelTimer = setInterval(draw, 3000);
  }
  // ── 파워쉘 칸(TASK-11707 · 도우미가 연 화면에서만 · 이 PC 파일이 그린다 · 시계 없음) ──
  // 길: ctx.helper.ps(youbot.html 이 도우미 화면에서만 넘긴다) — 실시간 연결 ws?kind=user|admin&k=<화면 열쇠>.
  // 오가는 줄: 화면 → 도우미 in · size · close / 도우미 → 화면 out · lost · fail · detached(scripts/pc/youbot_helper.py PsHub).
  function psTab($, H) {
    if (!H || !H.ps || !H.key || document.getElementById("ps")) return;   // 도우미 없이 연 화면(휴대폰 등)에는 이 칸을 세우지 않는다
    var main = $("workers").parentNode;
    var strip = el("div"), toMain = el("button", PS.back), toPs = el("button", PS.tab);
    strip.id = "ps-strip"; strip.className = "row"; toMain.className = "ghost";
    strip.appendChild(toMain); strip.appendChild(toPs);
    var pane = el("div"), head = el("div"), line = el("div", PS.hint), body = el("div");
    pane.id = "ps"; pane.hidden = true; head.className = "row"; line.className = "muted";
    body.style.cssText = "height:60vh;position:relative;background:#111;color:#ddd";
    pane.appendChild(head); pane.appendChild(line); pane.appendChild(body);
    main.appendChild(strip); main.appendChild(pane);
    var conns = {};
    function say(t) { line.textContent = t; }
    function others(hide) {   // 메인 화면 칸을 숨겼다 되살린다(원래 숨김 상태는 그대로 돌려놓는다)
      Array.prototype.forEach.call(main.children, function (c) {
        if (c === strip || c === pane) return;
        if (hide) { c.setAttribute("data-ps-was", c.hidden ? "1" : "0"); c.hidden = true; }
        else if (c.hasAttribute("data-ps-was")) { c.hidden = c.getAttribute("data-ps-was") === "1"; c.removeAttribute("data-ps-was"); }
      });
    }
    function show(kind) {   // 연 칸은 지우지 않고 숨긴다 — 다른 칸 · 메인에 다녀와도 치던 파워쉘이 그대로
      Object.keys(conns).forEach(function (k) { conns[k].box.hidden = k !== kind; });
    }
    function send(c, msg) { if (c.ws && c.ws.readyState === 1) c.ws.send(JSON.stringify(msg)); }
    function screen(kind) {   // 터미널 부품(있으면) · 없으면 글 칸 — 칸마다 하나
      var c = { kind: kind, box: el("div"), cols: 120, rows: 30 };
      c.box.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column";
      body.appendChild(c.box);
      if (window.Terminal) {
        var t = new window.Terminal({ fontSize: 13 });
        t.open(c.box);
        t.onData(function (d) { send(c, { t: "in", d: d }); });
        if (t.onResize) t.onResize(function (s) { send(c, { t: "size", c: s.cols, r: s.rows }); });
        c.cols = t.cols || c.cols; c.rows = t.rows || c.rows;
        c.write = function (s) { t.write(s); };
      } else {
        say(PS.plain);
        var pre = el("pre"), inp = el("input");
        pre.style.cssText = "flex:1;margin:0;overflow:auto;white-space:pre-wrap;font:13px monospace;padding:6px";
        inp.placeholder = "명령 — Enter"; inp.autocomplete = "off"; inp.spellcheck = false;
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { send(c, { t: "in", d: inp.value + "\r" }); inp.value = ""; } });
        c.box.appendChild(pre); c.box.appendChild(inp);
        c.write = function (s) { pre.textContent += s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, ""); pre.scrollTop = pre.scrollHeight; };
      }
      return c;
    }
    function open(kind) {   // 누르면 바로 연다(로그인 · 확인 창 · 암호 0) — 살아 있으면 도우미가 같은 파워쉘에 다시 붙인다
      var c = conns[kind] || (conns[kind] = screen(kind));
      show(kind); say(PS.hint);
      if (c.ws && c.ws.readyState <= 1) return c;
      c.ended = false;
      c.ws = new WebSocket(H.ps.ws + "?kind=" + encodeURIComponent(kind) + "&cols=" + c.cols + "&rows=" + c.rows +
                           "&k=" + encodeURIComponent(H.key));
      c.ws.onmessage = function (e) {
        var m;
        try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.t === "out") { c.write(m.d); return; }
        if (m.t === "lost" || m.t === "fail" || m.t === "detached") {   // 말없는 끊김 0 — 끝나면 반드시 한 줄
          c.ended = true; say(m.d); c.write("\r\n[" + m.d + "]\r\n");
        }
      };
      c.ws.onclose = function () { if (!c.ended) { c.ended = true; say(PS.lost); } };
      c.ws.onerror = function () { if (!c.ended) { c.ended = true; say(PS.lost); } };
      return c;
    }
    function shut(kind) {   // 닫는 것은 사람이 닫을 때뿐이다
      var c = conns[kind];
      if (c) { c.ended = true; send(c, { t: "close" }); }
      var urlClose = H.ps.close + "?kind=" + encodeURIComponent(kind);
      fetch(urlClose, { method: "POST", headers: { "X-Youbot-Key": H.key }, cache: "no-store" })
        .catch(function () { say(LOST); });
      if (c) { if (c.ws) c.ws.close(); body.removeChild(c.box); delete conns[kind]; }
      var rest = Object.keys(conns); if (rest.length) show(rest[0]);
    }
    (H.ps.kinds || ["user", "admin"]).forEach(function (kind) {
      var b = el("button", psLabel(kind)), x = el("button", PS.close);
      x.className = "ghost";
      b.onclick = function () { open(kind); };
      x.onclick = function () { shut(kind); };
      head.appendChild(b); head.appendChild(x);
    });
    toPs.onclick = function () {
      others(true); pane.hidden = false;
      if (Object.keys(conns).length) return;
      // 화면을 다시 열었다 — 도우미에 살아 있는 칸에만 다시 붙는다(관리자 칸을 새로 띄우지 않으니 확인 창도 뜨지 않는다)
      var urlState = H.ps.state;
      fetch(urlState, { headers: { "X-Youbot-Key": H.key }, cache: "no-store" }).then(function (r) { return r.json(); })
        .then(function (s) { return Object.keys((s && s.open) || {}).filter(function (k) { return s.open[k]; }); }, function () { return []; })
        .then(function (live) {
          if (!live.length) return open("user");
          live.forEach(function (k) { open(k); });
          show(live[0]);
        });
    };
    toMain.onclick = function () { pane.hidden = true; others(false); };
    if (psStay()) toPs.onclick();   // 문 칸(psDoor)이 #ps 로 넘겨 왔다 — 손 0 으로 파워쉘을 연다
  }
  function psLabel(kind) { var hit = PS.modes.filter(function (m) { return m[0] === kind; })[0]; return hit ? hit[1] : kind; }
  function psStay() { return /^#ps\b/.test(location.hash); }
  // ── 파워쉘 문 칸(TASK-11828 · 도우미 좌표가 없는 화면 — 파일 · 깃허브 판 · 틀 안) ──
  // 셸 연결 0 — 하는 일은 도우미 생사 재기(/ping) · 도우미 화면(#ps)으로 넘기기 · youbot-helper:start · 설치 파일 받기뿐이다.
  function psDoor($, repo, raw) {
    if (document.getElementById("ps") || document.getElementById("ps-door")) return;   // psTab 이 섰으면 문은 없다(칸 하나)
    var main = $("workers").parentNode;
    var strip = el("div"), toMain = el("button", PS.back), toPs = el("button", PS.tab);
    strip.id = "ps-strip"; strip.className = "row"; toMain.className = "ghost";
    strip.appendChild(toMain); strip.appendChild(toPs);
    var pane = el("div"), line = el("div", PS.probing), row = el("div"), wake = el("button", PS.wake);
    pane.id = "ps-door"; pane.hidden = true; line.className = "muted"; row.className = "row"; wake.hidden = true;
    row.appendChild(wake); pane.appendChild(line); pane.appendChild(row);
    var h1 = main.querySelector("h1");
    main.insertBefore(strip, h1 ? h1.nextSibling : main.firstChild); main.appendChild(pane);
    var poll = null;
    function join() {   // 살아 있다 — 도우미 화면으로 붙는다(손으로 주소를 넣지 않는다 · 쌓인 발화도 함께)
      clearInterval(poll); clearInterval(helperTimer);
      var list = shelf(); shelve([]);
      line.textContent = PS.joining;
      var url = helperUrl("/") + "#ps" + (list.length ? "&q=" + encodeURIComponent(JSON.stringify(list)) : "");
      if (window.top !== window.self) window.open(url, "_blank");   // 틀 안에서는 파워쉘이 서지 않는다 — 맨 위 창으로 연다
      else location.href = url;
    }
    function others(hide) {
      Array.prototype.forEach.call(main.children, function (c) {
        if (c === strip || c === pane || c.tagName === "H1") return;
        if (hide) { c.setAttribute("data-ps-was", c.hidden ? "1" : "0"); c.hidden = true; }
        else if (c.hasAttribute("data-ps-was")) { c.hidden = c.getAttribute("data-ps-was") === "1"; c.removeAttribute("data-ps-was"); }
      });
    }
    wake.onclick = function () {   // 등록된 주소로 띄우고 · 사전 간격으로 재고 · 시한을 넘기면 설치 파일
      wake.disabled = true;
      line.textContent = PS.waking.replace("{n}", CFG.launcher_wake_poll_sec);
      location.href = "youbot-helper:start";      // install_youbot_helper.ps1 이 HKCU 에 등록한 주소(installButton 과 같은 길)
      var until = Date.now() + CFG.launcher_wake_limit_sec * 1000, gave = false;
      clearInterval(poll);
      poll = setInterval(function () {
        pingHelper().then(function (alive) {
          if (alive) return join();
          if (!gave && Date.now() >= until) {
            gave = true; wake.disabled = false;
            fetchSetup(repo, raw, line, PS.nostart);
          }
        });
      }, CFG.launcher_wake_poll_sec * 1000);
    };
    toPs.onclick = function () {
      others(true); pane.hidden = false;
      line.textContent = PS.probing;
      pingHelper().then(function (alive) {
        if (alive) return join();
        line.textContent = PS.dead; wake.hidden = false;
      });
    };
    toMain.onclick = function () { pane.hidden = true; others(false); };
    return pane;
  }
  /* 껍데기에서 받아 둔 발화(#q=)를 도우미에게 순서대로 넘긴다. */
  function takeQueued() {
    var m = /[#&]q=([^&]*)/.exec(location.hash);
    if (!m) return Promise.resolve();
    var list = [];
    try { list = JSON.parse(decodeURIComponent(m[1])) || []; } catch (e) { list = []; }
    history.replaceState(null, "", location.pathname + location.search + (location.hash.indexOf("manage") >= 0 ? "#manage" : ""));
    return list.reduce(function (p, x) { return p.then(function () { return api("say", { text: x.text }); }); }, Promise.resolve());
  }

  window.youbotRun = function (repo, ctx) {
    var $ = ctx.$, status = ctx.status, raw = ctx.raw, cache = ctx.cache, manage = onHelper() && location.hash === "#manage";
    var stay = manage || (onHelper() && psStay());   // 파워쉘로 붙으러 온 도우미 화면은 워커 화면으로 넘어가지 않는다
    var helperDown = false;   // 껍데기에서 /ping 을 재어 도우미가 없다고 안 뒤면 참(HELPER_DOWN 한 줄을 띄운 상태 — TASK-11827)
    clearTimeout(timer);
    status("저장소를 읽는 중…");
    $("workers").innerHTML = "";
    if (onHelper()) { psTab($, ctx.helper); takeQueued().then(function () { panel($, stay); }); }
    else { talkBox($, function (t) { shellSay($, t); }); }
    psDoor($, repo, raw);   // 파워쉘 칸은 여는 길과 상관없이 늘 선다 — psTab 이 서지 못한 화면에서는 문 칸(TASK-11828)
    function toHelper(tag) {   // tag "#ps" — 도우미 화면에서 워커로 곧장 떠나지 않고 파워쉘 칸을 연다(문 칸 join 과 같은 자리)
      var list = shelf(), q = list.length ? "q=" + encodeURIComponent(JSON.stringify(list)) : "";
      shelve([]);
      status("PC 도우미가 섰습니다 — 도우미 화면으로 넘어갑니다…");
      location.href = helperUrl("/") + (tag || "") + (q ? (tag ? "&" : "#") + q : "");
    }
    function again(why) {
      status(CFG.launcher_down_text + (why ? "\n" + why : "") + "\n" + CFG.launcher_retry_sec + "초마다 다시 붙습니다." +
             (onHelper() ? "" : "\n워커가 없어도 아래 발화창은 받습니다."), true);
      $("again").hidden = false;
      clearTimeout(timer); timer = setTimeout(round, CFG.launcher_retry_sec * 1000);
      // 워커가 없을 때 복구의 손은 PC 도우미다 — 살아 있으면 그 화면으로 넘어가고, 없으면 단추 하나를 보인다.
      if (!onHelper()) {
        pingHelper().then(function (alive) {
          if (alive) return toHelper();
          status(LOST, true);
          installButton($, repo, raw);
          watchHelper(toHelper);
        });
      }
    }
    function go(w) {
      if (onHelper()) {   // 도우미에 쌓인 발화를 먼저 받아 함께 넘긴다(넘긴 만큼만 도우미가 지운다)
        return api("state").then(function (s) {
          var held = (s.outbox || []).slice();
          return (held.length ? api("carried", { n: held.length }) : Promise.resolve()).then(function () { location.href = w.url + carryHash(held); });
        }).catch(function () { location.href = w.url; });
      }
      var list = shelf();
      if (list.length) shelve([]);
      status(w.name + " 유봇으로 이동합니다…" + (list.length ? "(받아 둔 발화 " + list.length + "건을 넘깁니다)" : ""));
      location.href = w.url + carryHash(list);
    }
    function round() {
      return readList(repo, raw, cache).then(function (list) {
        var up = list.filter(function (w) { return w.up; });
        if (!up.length) return again(list.map(function (w) { return w.name; }).join(" · "));
        $("again").hidden = true;
        // 도우미 없음 한 줄을 띄운 입구는 여는 길(파일 · 깃허브 판)과 무관하게 곧장 넘어가지 않는다
        // (고지 · 단추가 사라지지 않게 — TASK-11827 · 깃허브 판까지 넓힘 TASK-11870) · 워커로는 워커 단추로 넘어간다
        var hold = helperDown;
        if (list.length === 1 && !stay && !hold) {
          if (onHelper() || shelf().length) return go(list[0]);   // 받아 둔 발화가 있으면 함께 넘긴다
          status(list[0].name + " 유봇으로 이동합니다…");
          location.href = list[0].url;
          return;
        }
        status(manage ? "기계 관리 화면입니다." : helperDown ? HELPER_DOWN + "\n워커를 고르세요." : "워커를 고르세요.", helperDown);
        $("workers").innerHTML = "";
        list.forEach(function (w) {
          var li = el("li"), b = el("button", w.name + (w.up ? "" : " — " + CFG.launcher_down_text));
          b.disabled = !w.up; b.onclick = function () { go(w); };
          li.appendChild(b); $("workers").appendChild(li);
        });
        if (up.length < list.length) { clearTimeout(timer); timer = setTimeout(round, CFG.launcher_retry_sec * 1000); }
      }).catch(function (e) { again("접속 실패: " + (e && e.message ? e.message : e)); });
    }
    /* 껍데기(파일 · 깃허브 판)는 워커를 읽기 전에 도우미를 한 번 잰다 — 파워쉘 칸은 도우미 화면에서만 서므로(TASK-11707),
       살아 있으면 그 화면 #ps 로 넘기고, 없으면 까닭 한 줄 + 단추를 보이고 도우미가 서면 스스로 넘어간다(TASK-11827). */
    function firstPing() {
      if (onHelper()) return Promise.resolve(false);
      return pingHelper().then(function (alive) {
        if (alive) { toHelper("#ps"); return true; }
        helperDown = true;
        status(HELPER_DOWN, true);
        installButton($, repo, raw);
        watchHelper(function () { toHelper("#ps"); });
        return false;
      });
    }
    return loadCfg(repo, raw, cache).then(firstPing).then(function (moved) { if (!moved) return round(); });
  };
  window.youbotRun.version = VERSION;
})();
