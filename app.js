/* TV Dashboard - main script.
   Plain old JavaScript (ES5) so it runs on old Smart TV browsers.
   You should not need to change this file: settings are in config.js. */
(function () {
  "use strict";

  var C = window.CONFIG || {};
  var KEYS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  var DAYS = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  var MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli",
                "augustus", "september", "oktober", "november", "december"];
  var HMONTHS = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula",
                 "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal",
                 "Dhu al-Qi'dah", "Dhu al-Hijjah"];

  function $(id) { return document.getElementById(id); }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function hhmm(d) { return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function dayKey(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  function showError(msg) {
    var e = $("error");
    e.innerHTML = msg;
    e.style.display = "block";
  }

  /* ---------------- Dates ---------------- */

  function dutchDate(d) {
    var day = DAYS[d.getDay()];
    return day.charAt(0).toUpperCase() + day.slice(1) + " " + d.getDate() + " " +
      MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  /* Tabular ("Kuwaiti") Islamic calendar. Can differ by a day from
     the moon-sighting date; correct with hijriOffsetDays in config.js. */
  function hijriDate(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (C.hijriOffsetDays || 0));
    var day = x.getDate(), m = x.getMonth() + 1, y = x.getFullYear();
    if (m < 3) { y -= 1; m += 12; }
    var a = Math.floor(y / 100);
    var b = 2 - a + Math.floor(a / 4);
    if (y < 1583) { b = 0; }
    var jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524;
    var iyear = 10631 / 30, shift1 = 8.01 / 60;
    var z = jd - 1948084;
    var cyc = Math.floor(z / 10631);
    z = z - 10631 * cyc;
    var j = Math.floor((z - shift1) / iyear);
    var iy = 30 * cyc + j;
    z = z - Math.floor(j * iyear + shift1);
    var im = Math.floor((z + 28.5001) / 29.5);
    if (im === 13) { im = 12; }
    var id = z - Math.floor(29.5001 * im - 29);
    return id + " " + HMONTHS[im - 1] + " " + iy + " AH";
  }

  /* ---------------- Prayer times ---------------- */

  var params = null, coords = null;
  var today = null, todayTimes = null, tomorrowFajr = null;

  function setupAdhan() {
    if (!window.adhan) { showError("lib/adhan.js niet gevonden"); return false; }
    coords = new adhan.Coordinates(C.latitude, C.longitude);
    var m = adhan.CalculationMethod[C.method] || adhan.CalculationMethod.MuslimWorldLeague;
    params = m();
    params.madhab = (C.madhab === "Hanafi") ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    if (C.highLatitudeRule && adhan.HighLatitudeRule[C.highLatitudeRule]) {
      params.highLatitudeRule = adhan.HighLatitudeRule[C.highLatitudeRule];
    }
    var off = C.offsets || {};
    for (var i = 0; i < KEYS.length; i++) {
      params.adjustments[KEYS[i]] = off[KEYS[i]] || 0;
    }
    return true;
  }

  function timesFor(d) {
    var pt = new adhan.PrayerTimes(coords, d, params);
    var list = [];
    for (var i = 0; i < KEYS.length; i++) {
      list.push({ key: KEYS[i], name: (C.prayerNames || {})[KEYS[i]] || KEYS[i], time: pt[KEYS[i]] });
    }
    return list;
  }

  function buildPrayerBoxes() {
    var html = "";
    for (var i = 0; i < todayTimes.length; i++) {
      html += '<div class="p" id="p' + i + '"><div class="n">' + todayTimes[i].name +
        '</div><div class="t">' + hhmm(todayTimes[i].time) + "</div></div>";
    }
    $("prayers").innerHTML = html;
  }

  function newDay(now) {
    today = dayKey(now);
    $("date").innerHTML = dutchDate(now);
    $("hijri").innerHTML = hijriDate(now);
    if (params) {
      todayTimes = timesFor(now);
      var tm = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      tomorrowFajr = timesFor(tm)[0];
      buildPrayerBoxes();
    }
  }

  function updatePrayers(now) {
    if (!todayTimes) { return; }
    var next = null, nextIndex = -1;
    for (var i = 0; i < todayTimes.length; i++) {
      var box = $("p" + i);
      if (todayTimes[i].time > now) {
        if (!next) { next = todayTimes[i]; nextIndex = i; }
        box.className = (i === nextIndex) ? "p now" : "p";
      } else {
        box.className = "p past";
      }
    }
    if (!next) { next = tomorrowFajr; }
    var mins = Math.ceil((next.time - now) / 60000);
    var h = Math.floor(mins / 60), mm = mins % 60;
    $("next").innerHTML = next.name + " " + (C.nextWord || "over") + " " + h + ":" + pad(mm);
  }

  /* ---------------- Background photos ---------------- */

  var photoIndex = -1, layer = 0;

  function nextPhoto() {
    var list = C.photos || [];
    if (!list.length) { return; }
    photoIndex = (photoIndex + 1) % list.length;
    var url = "photos/" + list[photoIndex];
    var img = new Image();
    img.onload = function () {
      var show = layer === 0 ? $("bg1") : $("bg2");
      var hide = layer === 0 ? $("bg2") : $("bg1");
      show.style.backgroundImage = "url('" + url + "')";
      show.className = "bg show";
      hide.className = "bg";
      layer = 1 - layer;
    };
    img.onerror = function () { /* missing photo: just skip it next time */ };
    img.src = url;
  }

  /* ---------------- Alarms and notices ---------------- */

  var chime = null, overlayTimer = null, fired = {};

  function playChime() {
    try {
      if (!chime) { chime = new Audio("sounds/chime.wav"); }
      chime.currentTime = 0;
      var p = chime.play();
      if (p && p["catch"]) { p["catch"](function () {}); }
    } catch (e) { /* sound not allowed or not supported: ignore */ }
  }

  function showOverlay(text, soft, seconds, sound) {
    $("overlayText").innerHTML = text;
    $("overlay").className = soft ? "on soft" : "on";
    if (sound) { playChime(); }
    if (overlayTimer) { clearTimeout(overlayTimer); }
    overlayTimer = setTimeout(hideOverlay, (seconds || 60) * 1000);
  }

  function hideOverlay() {
    $("overlay").className = "";
    if (overlayTimer) { clearTimeout(overlayTimer); overlayTimer = null; }
  }

  function once(key) {
    if (fired[key]) { return false; }
    fired[key] = true;
    return true;
  }

  function checkAlarms(now) {
    var t = hhmm(now), d = dayKey(now), i;
    var alarms = C.alarms || [];
    for (i = 0; i < alarms.length; i++) {
      if (alarms[i].time === t && once(d + "a" + i)) {
        showOverlay(alarms[i].message, false, C.alarmShowSeconds, C.alarmSound);
      }
    }
    if (C.prayerNotice && todayTimes) {
      for (i = 0; i < todayTimes.length; i++) {
        var p = todayTimes[i];
        if (p.key !== "sunrise" && hhmm(p.time) === t && once(d + "p" + i)) {
          showOverlay((C.prayerNoticeText || "") + " " + p.name, true,
            C.prayerNoticeSeconds, C.prayerNoticeSound);
        }
      }
    }
    if (C.dailyReloadAt && t === C.dailyReloadAt && now.getSeconds() < 5 &&
        now.getTime() - startTime > 120000) {
      window.location.reload();
    }
  }

  /* ---------------- Main loop ---------------- */

  var startTime = new Date().getTime();

  function tick() {
    var now = new Date();
    $("clock").innerHTML = hhmm(now);
    if (dayKey(now) !== today) { fired = {}; newDay(now); }
    updatePrayers(now);
    checkAlarms(now);
  }

  function start() {
    $("place").innerHTML = C.cityName || "";
    $("shade").style.opacity = (C.darkness === undefined) ? 0.55 : C.darkness;
    try { setupAdhan(); } catch (e) { showError("Fout in gebedstijden: " + e.message); }
    tick();
    setInterval(tick, 1000);
    nextPhoto();
    setInterval(nextPhoto, (C.photoSeconds || 30) * 1000);
    /* any remote button (OK, Back, ...) closes the message */
    document.onkeydown = function (e) {
      var code = (e || window.event).keyCode;
      /* Return button (10009) closes the installed TV app, only when no message is open */
      if (code === 10009 && $("overlay").className === "" && window.tizen) {
        try { tizen.application.getCurrentApplication().exit(); } catch (x) {}
        return;
      }
      hideOverlay();
    };
    $("overlay").onclick = hideOverlay;
    /* installed TV app only: keep the screensaver off (does nothing in a browser) */
    try {
      if (window.webapis && webapis.appcommon) {
        webapis.appcommon.setScreenSaver(
          webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF);
      }
    } catch (x) { /* not available: ignore */ }
  }

  window.onerror = function (msg) { showError("Fout: " + msg); };
  start();
}());
