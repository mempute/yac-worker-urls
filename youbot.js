/* 유봇 입구 동작 코드 — youbot.html(PC 껍데기)이 공개 주소 저장소에서 매번 최신을 읽어 실행한다
   (관제 직접 수행 2026-12-11 22:2x · 사용자 결정 「youbot.html 이 변경될 경우도 자동으로 반영되게」).
   저장소 자리: projects/youbot-ui/static/youbot.js → 워커 기동 시 공개 저장소(mempute/yac-worker-urls)로 발행.
   계약: window.youbotRun(repo, ctx) — ctx = { $, status, raw, showForm }. 공개 저장소의 workers.txt·<워커>.txt 를
   읽어 1대면 바로 이동, 여럿이면 목록. 게이트웨이 직접 호출 0(이동만). 비밀 0. */
(function () {
  "use strict";
  var VERSION = "2026-12-11.1";

  function fetchText(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error(r.status === 404 ? "파일 없음(" + url.split("/").pop().split("?")[0] + ")" : "HTTP " + r.status);
      return r.text();
    });
  }
  function isUiUrl(u) { return /^https:\/\/[A-Za-z0-9.-]+(:\d+)?\/[A-Za-z0-9_\/.-]*$/.test(u); }

  window.youbotRun = function (repo, ctx) {
    var $ = ctx.$, status = ctx.status, raw = ctx.raw;
    status("저장소를 읽는 중…");
    $("workers").innerHTML = "";
    return fetchText(raw(repo, "workers.txt")).then(function (txt) {
      var names = txt.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!names.length) throw new Error("workers.txt 가 비어 있습니다 — 워커가 아직 주소를 발행하지 않았습니다.");
      return Promise.all(names.map(function (n) {
        return fetchText(raw(repo, n + ".txt")).then(function (u) { return { name: n, url: u.trim() }; });
      }));
    }).then(function (list) {
      list = list.filter(function (w) { return isUiUrl(w.url); });
      if (!list.length) throw new Error("읽을 수 있는 워커 주소가 없습니다.");
      if (list.length === 1) {
        status(list[0].name + " 유봇으로 이동합니다…");
        location.href = list[0].url;
        return;
      }
      status("워커를 고르세요.");
      list.forEach(function (w) {
        var li = document.createElement("li"), b = document.createElement("button");
        b.textContent = w.name; b.onclick = function () { location.href = w.url; };
        li.appendChild(b); $("workers").appendChild(li);
      });
    }).catch(function (e) {
      status("접속 실패: " + (e && e.message ? e.message : e), true);
      $("again").hidden = false;
    });
  };
  window.youbotRun.version = VERSION;
})();
