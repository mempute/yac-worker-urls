/* 유봇 입구 동작 코드 — youbot.html(PC 껍데기)이 공개 주소 저장소에서 매번 최신을 읽어 실행한다
   (관제 직접 수행 2026-12-11 22:2x · 사용자 결정 「youbot.html 이 변경될 경우도 자동으로 반영되게」).
   저장소 자리: projects/youbot-ui/static/youbot.js → 워커 기동 시 공개 저장소(mempute/yac-worker-urls)로 발행.
   계약: window.youbotRun(repo, ctx) — ctx = { $, status, raw, showForm }. 공개 저장소의 workers.txt·<워커>.txt 를
   읽어 1대면 바로 이동, 여럿이면 목록. 게이트웨이에는 생사 확인(no-cors · 내용을 못 읽는다)과 이동만 한다. 비밀 0.
   TASK-10637: 접속이 안 되면 「기계 응답 없음 — 복구 중」 을 보이고 사전 간격으로 주소부터 다시 읽어 붙는다. 이 화면을
   PC 도우미(scripts/pc/youbot_helper.py · 127.0.0.1)가 열었으면 복구 진행 줄과 기계 명령 단추를 함께 보인다. 숨김 입력
   값은 도우미에게만 한 번 보내고 저장하지 않는다. 값(간격·문면)의 원천은 config/youbot_helper.yml 한 벌이다. */
(function () {
  "use strict";
  var VERSION = "2026-12-18.1";
  var CFG = { launcher_retry_sec: 10, launcher_probe_timeout_sec: 8, launcher_down_text: "기계 응답 없음 — 복구 중", helper_port: 8799 };
  var LOST = "PC 도우미가 응답하지 않습니다 — PC 를 다시 로그인하거나 설치 한 줄을 다시 실행한 뒤 이 화면을 새로 열어 주세요.";
  var timer = null, panelTimer = null;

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

  function loadCfg(repo, raw) {
    return fetchText(raw(repo, "youbot_launcher.json")).then(function (t) {
      var got = JSON.parse(t);
      Object.keys(CFG).forEach(function (k) { if (got[k]) CFG[k] = got[k]; });
    }).catch(function () { /* 사전 사본이 아직 없으면 위 기본값 */ });
  }
  /* 생사 — 다른 출처라 응답 내용은 못 읽고 「닿았는가」 만 안다(5xx 구분은 도우미가 잰다). */
  function probe(url) {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, CFG.launcher_probe_timeout_sec * 1000);
    return fetch(url, { mode: "no-cors", cache: "no-store", signal: stop.signal })
      .then(function () { clearTimeout(t); return true; }, function () { clearTimeout(t); return false; });
  }
  function readList(repo, raw) {
    return fetchText(raw(repo, "workers.txt")).then(function (txt) {
      var names = txt.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!names.length) throw new Error("workers.txt 가 비어 있습니다 — 워커가 아직 주소를 발행하지 않았습니다.");
      return Promise.all(names.map(function (n) {
        return fetchText(raw(repo, n + ".txt")).then(function (u) { return { name: n, url: u.trim() }; });
      }));
    }).then(function (list) {
      list = list.filter(function (w) { return isUiUrl(w.url); });
      if (!list.length) throw new Error("읽을 수 있는 워커 주소가 없습니다.");
      return Promise.all(list.map(function (w) { return probe(w.url).then(function (up) { w.up = up; return w; }); }));
    });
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
  function panel($) {
    var box = document.getElementById("helper");
    if (box) return;
    box = el("div"); box.id = "helper"; $("workers").parentNode.appendChild(box);
    box.appendChild(el("h1", "기계 관리"));
    var state = el("div"), worker = field(box, "워커 이름"), host = field(box, "ssh 호스트 (새 기계·이관·재구축)"), port = field(box, "ssh 포트");
    var token = field(box, "깃허브 토큰 (새 기계에만 · 화면과 로그에 남지 않습니다)", true);
    var pass = field(box, "암호구 (새 기계에만 · 화면과 로그에 남지 않습니다)", true);
    var rl = el("label"), retire = el("input"); retire.type = "checkbox";
    rl.appendChild(retire); rl.appendChild(document.createTextNode(" 이관 뒤 옛 기계 삭제까지")); box.appendChild(rl);
    var row = el("div"), msg = el("div"), log = el("pre"); row.className = "row"; msg.className = "muted";
    log.style.cssText = "max-height:260px;overflow:auto;font-size:12px;white-space:pre-wrap";
    worker.value = "vast1";
    [state, row, msg, log].forEach(function (e) { box.appendChild(e); });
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
    function draw() {
      api("state").then(function (s) {
        state.textContent = (s.workers || []).map(function (w) {
          return w.name + " — " + w.phase + (w.busy && w.busy !== "감시" ? " · " + w.busy + " 중" : "") + (w.why ? " · " + w.why : "") +
            (w.todo ? "\n사람 할 일: " + w.todo : "");
        }).join("\n");
        state.style.whiteSpace = "pre-wrap";
        log.textContent = (s.lines || []).map(function (l) { return l.worker + "  " + l.text; }).join("\n");
      }).catch(function () { state.textContent = LOST; });
    }
    draw(); clearInterval(panelTimer); panelTimer = setInterval(draw, 3000);
  }

  window.youbotRun = function (repo, ctx) {
    var $ = ctx.$, status = ctx.status, raw = ctx.raw, manage = onHelper() && location.hash === "#manage";
    clearTimeout(timer);
    status("저장소를 읽는 중…");
    $("workers").innerHTML = "";
    if (onHelper()) panel($);
    function again(why) {
      status(CFG.launcher_down_text + (why ? "\n" + why : "") + "\n" + CFG.launcher_retry_sec + "초마다 다시 붙습니다." +
             (onHelper() ? "" : "\nPC 도우미가 켜져 있으면 http://127.0.0.1:" + CFG.helper_port + "/ 에서 복구 진행과 기계 명령을 볼 수 있습니다."), true);
      $("again").hidden = false;
      clearTimeout(timer); timer = setTimeout(round, CFG.launcher_retry_sec * 1000);
    }
    function round() {
      return readList(repo, raw).then(function (list) {
        var up = list.filter(function (w) { return w.up; });
        if (!up.length) return again(list.map(function (w) { return w.name; }).join(" · "));
        $("again").hidden = true;
        if (list.length === 1 && !manage) {
          status(list[0].name + " 유봇으로 이동합니다…");
          location.href = list[0].url;
          return;
        }
        status(manage ? "기계 관리 화면입니다." : "워커를 고르세요.");
        $("workers").innerHTML = "";
        list.forEach(function (w) {
          var li = el("li"), b = el("button", w.name + (w.up ? "" : " — " + CFG.launcher_down_text));
          b.disabled = !w.up; b.onclick = function () { location.href = w.url; };
          li.appendChild(b); $("workers").appendChild(li);
        });
        if (up.length < list.length) { clearTimeout(timer); timer = setTimeout(round, CFG.launcher_retry_sec * 1000); }
      }).catch(function (e) { again("접속 실패: " + (e && e.message ? e.message : e)); });
    }
    return loadCfg(repo, raw).then(round);
  };
  window.youbotRun.version = VERSION;
})();
