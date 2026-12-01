/* 한중 단어 카드 / 韩中单词卡 — 애플리케이션 로직
 * 바닐라 JavaScript(단일 페이지)로 작성되어 별도 설치 없이 바로 실행됩니다.
 * 纯原生 JavaScript 单页应用，无需安装即可运行。
 */
(function () {
  "use strict";

  var STORE_KEY = "kozh-word-cards-v1";
  var DAILY_GOAL = 10;
  var WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];
  var WEEKDAY_ZH = ["日", "一", "二", "三", "四", "五", "六"];

  /* ---------------- 유틸 / 工具 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  // 한국어 / 中文 병기
  function bi(ko, zh) {
    return '<span class="txt-ko">' + esc(ko) + '</span><span class="sep">/</span><span class="txt-zh">' + esc(zh) + "</span>";
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function todayKey(date) {
    var d = date || new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function shiftDay(date, delta) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + delta);
    return d;
  }

  function pct(part, total) {
    if (!total) return 0;
    return Math.round((part / total) * 100);
  }

  function wordById(id) {
    for (var i = 0; i < WORDS.length; i++) if (WORDS[i].id === id) return WORDS[i];
    return null;
  }

  function wordsOf(cat) {
    if (!cat || cat === "all") return WORDS.slice();
    return WORDS.filter(function (w) { return w.cat === cat; });
  }

  function catOf(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return CATEGORIES[0];
  }

  function catLabel(id) {
    var c = catOf(id);
    return c.icon + " " + bi(c.ko, c.zh);
  }

  /* ---------------- 상태 / 状态 ---------------- */
  var state = {
    view: "home",
    progress: {},
    favorites: [],
    daily: {},
    settings: { theme: "light", tts: true },
    deck: { cat: "all", order: [], i: 0, flipped: false },
    quiz: null,
    list: { q: "", cat: "all" }
  };

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data && typeof data === "object") {
        state.progress = data.progress || {};
        state.favorites = Array.isArray(data.favorites) ? data.favorites : [];
        state.daily = data.daily || {};
        if (data.settings) {
          state.settings.theme = data.settings.theme === "dark" ? "dark" : "light";
          state.settings.tts = data.settings.tts !== false;
        }
      }
    } catch (err) {
      // 저장소를 사용할 수 없어도 앱은 계속 동작합니다. / 即使无法使用存储，应用仍可运行。
      state.progress = {};
      state.favorites = [];
      state.daily = {};
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({
        progress: state.progress,
        favorites: state.favorites,
        daily: state.daily,
        settings: state.settings
      }));
    } catch (err) { /* 저장 실패는 조용히 무시 / 静默忽略存储失败 */ }
  }

  /* ---------------- 통계 / 统计 ---------------- */
  function learnedCount() { return Object.keys(state.progress).length; }

  function totals() {
    var seen = 0, correct = 0;
    Object.keys(state.progress).forEach(function (id) {
      var p = state.progress[id];
      seen += p.seen || 0;
      correct += p.correct || 0;
    });
    return { seen: seen, correct: correct };
  }

  function accuracy() {
    var t = totals();
    return t.seen ? Math.round((t.correct / t.seen) * 100) : 0;
  }

  function streak() {
    var cursor = new Date();
    if (!state.daily[todayKey(cursor)]) cursor = shiftDay(cursor, -1);
    var count = 0;
    while (state.daily[todayKey(cursor)]) {
      count++;
      cursor = shiftDay(cursor, -1);
    }
    return count;
  }

  function todayCount() {
    return state.daily[todayKey()] || 0;
  }

  function recordAnswer(id, correct) {
    var p = state.progress[id] || { seen: 0, correct: 0, wrong: 0 };
    p.seen = (p.seen || 0) + 1;
    if (correct) p.correct = (p.correct || 0) + 1;
    else p.wrong = (p.wrong || 0) + 1;
    p.last = Date.now();
    state.progress[id] = p;

    var key = todayKey();
    state.daily[key] = (state.daily[key] || 0) + 1;
    saveState();
  }

  /* ---------------- 음성 / 语音 ---------------- */
  function speak(text, lang) {
    if (!state.settings.tts || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch (err) { /* 무시 / 忽略 */ }
  }

  /* ---------------- 토스트 / 提示 ---------------- */
  var toastTimer = null;
  function toast(ko, zh) {
    var el = $("#toast");
    if (!el) return;
    el.innerHTML = bi(ko, zh);
    el.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  /* ---------------- 홈 / 首页 ---------------- */
  function renderHome() {
    var learned = learnedCount();
    var totalWords = WORDS.length;
    var learnedPct = pct(learned, totalWords);
    var goalNow = Math.min(todayCount(), DAILY_GOAL);
    var goalPct = pct(goalNow, DAILY_GOAL);

    var circumference = 2 * Math.PI * 54;
    var dash = circumference * (learnedPct / 100);

    var stats = [
      { label: bi("학습한 단어", "已学单词"), value: learned, hint: bi("전체 " + totalWords + "개", "共 " + totalWords + " 个") },
      { label: bi("정확도", "正确率"), value: accuracy() + "%", hint: bi("누적 " + totals().seen + "회 응답", "累计作答 " + totals().seen + " 次") },
      { label: bi("연속 학습", "连续学习"), value: streak(), hint: bi("일 연속", "天连续") },
      { label: bi("즐겨찾기", "收藏"), value: state.favorites.length, hint: bi("단어장에서 추가", "在单词表中添加") }
    ];

    var statHtml = stats.map(function (s) {
      return '<div class="stat"><div class="label">' + s.label + '</div><div class="value">' + esc(s.value) +
        '</div><div class="hint">' + s.hint + "</div></div>";
    }).join("");

    // 최근 7일 그래프
    var days = [];
    var maxCount = 1;
    for (var k = 6; k >= 0; k--) {
      var d = shiftDay(new Date(), -k);
      var key = todayKey(d);
      var c = state.daily[key] || 0;
      if (c > maxCount) maxCount = c;
      days.push({ date: d, count: c, key: key });
    }
    var chartHtml = days.map(function (day) {
      var h = Math.max(4, Math.round((day.count / maxCount) * 100));
      var isToday = day.key === todayKey();
      return '<div class="col' + (isToday ? " is-today" : "") + '">' +
        '<span class="count">' + day.count + "</span>" +
        '<div class="stick" style="height:' + h + '%"></div>' +
        '<span class="day">' + WEEKDAY_KO[day.date.getDay()] + " / " + WEEKDAY_ZH[day.date.getDay()] + "</span>" +
        "</div>";
    }).join("");

    // 카테고리 진행
    var catHtml = CATEGORIES.filter(function (c) { return c.id !== "all"; }).map(function (c) {
      var list = wordsOf(c.id);
      var done = list.filter(function (w) { return state.progress[w.id]; }).length;
      var p = pct(done, list.length);
      return '<div class="cat-row">' +
        '<div class="top"><span>' + c.icon + " " + bi(c.ko, c.zh) + '</span><span class="n">' + done + "/" + list.length + "</span></div>" +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        "</div>";
    }).join("");

    return '' +
      '<section class="card hero">' +
        "<div>" +
          '<h2><span class="txt-ko">오늘도 10분, 시작해 볼까요?</span><span class="txt-zh">今天也用十分钟开始吧？</span></h2>' +
          "<p>" + bi("카드로 익히고, 퀴즈로 확인하세요.", "用卡片记忆，用测验检验。") + "</p>" +
          '<button class="btn primary" data-action="go-cards" type="button">' + bi("학습 시작", "开始学习") + "</button>" +
          '<div class="goal">' +
            '<div class="goal-top"><span>' + bi("오늘의 목표", "今日目标") + "</span><span>" + goalNow + " / " + DAILY_GOAL + "</span></div>" +
            '<div class="bar"><i style="width:' + goalPct + '%"></i></div>' +
          "</div>" +
        "</div>" +
        '<div class="hero-figure"><div class="ring">' +
          '<svg viewBox="0 0 120 120" role="img" aria-label="' + esc("학습 진행률 / 学习进度") + '">' +
            "<defs><linearGradient id=\"ringGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">" +
              '<stop offset="0%" stop-color="var(--accent)"/><stop offset="100%" stop-color="var(--accent-2)"/>' +
            "</linearGradient></defs>" +
            '<circle class="ring-track" cx="60" cy="60" r="54"/>' +
            '<circle class="ring-value" cx="60" cy="60" r="54" stroke-dasharray="' + circumference.toFixed(1) + '" stroke-dashoffset="' + (circumference - dash).toFixed(1) + '"/>' +
          "</svg>" +
          '<div class="ring-label"><strong>' + learnedPct + '%</strong><span>' + bi("진행률", "完成度") + "</span></div>" +
        "</div></div>" +
      "</section>" +
      '<div class="stat-grid">' + statHtml + "</div>" +
      '<div class="panels">' +
        '<section class="card panel"><h3>' + bi("최근 7일 학습량", "近七天学习量") + "</h3>" +
          '<div class="chart">' + chartHtml + "</div></section>" +
        '<section class="card panel"><h3>' + bi("카테고리별 진행", "分类进度") + "</h3>" +
          '<div class="cat-list">' + catHtml + "</div></section>" +
      "</div>";
  }

  /* ---------------- 카드 학습 / 卡片学习 ---------------- */
  function buildDeck(cat) {
    state.deck.cat = cat;
    state.deck.order = shuffle(wordsOf(cat)).map(function (w) { return w.id; });
    state.deck.i = 0;
    state.deck.flipped = false;
  }

  function ensureDeck() {
    if (!state.deck.order.length) buildDeck(state.deck.cat);
  }

  function renderCards() {
    ensureDeck();
    var order = state.deck.order;
    var total = order.length;
    var idx = Math.min(state.deck.i, total - 1);
    var word = wordById(order[idx]);
    var cat = catOf(word.cat);

    var chips = CATEGORIES.map(function (c) {
      return '<button type="button" class="chip' + (c.id === state.deck.cat ? " active" : "") +
        '" data-action="deck-cat" data-cat="' + c.id + '">' + c.icon + " " + bi(c.ko, c.zh) + "</button>";
    }).join("");

    var knownCount = order.filter(function (id) { return state.progress[id]; }).length;

    return '' +
      '<div class="deck-toolbar">' +
        '<div class="chip-row">' + chips + "</div>" +
        '<div class="progress-pill">' + bi("카드", "卡片") + " " + (idx + 1) + " / " + total +
          "　·　" + bi("학습 완료", "已学") + " " + knownCount + "</div>" +
      "</div>" +
      '<div class="flip-scene">' +
        '<div class="flip-card' + (state.deck.flipped ? " flipped" : "") + '" data-action="flip" role="button" tabindex="0" aria-label="' + esc("카드를 뒤집어 뜻 보기 / 翻转卡片查看释义") + '">' +
          '<div class="face front">' +
            '<span class="tag">' + cat.icon + " " + bi(cat.ko, cat.zh) + "</span>" +
            '<div class="word">' + esc(word.ko) + "</div>" +
            '<div class="sub">' + bi("뒤집어서 뜻 보기", "翻转查看释义") + "</div>" +
          "</div>" +
          '<div class="face back">' +
            '<span class="tag">' + bi("중국어", "中文") + "</span>" +
            '<div class="word">' + esc(word.zh) + "</div>" +
            '<div class="px">' + esc(word.px) + "</div>" +
            '<div class="ex">' + esc(word.exKo) + "<br>" + esc(word.exZh) + "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="deck-controls">' +
        '<button type="button" class="btn" data-action="card-prev">' + bi("이전", "上一个") + "</button>" +
        '<button type="button" class="btn" data-action="speak">🔊 ' + bi("발음", "发音") + "</button>" +
        '<button type="button" class="btn" data-action="card-flip">' + bi("뒤집기", "翻转") + "</button>" +
        '<button type="button" class="btn bad" data-action="card-no">' + bi("몰라요", "不会") + "</button>" +
        '<button type="button" class="btn ok" data-action="card-yes">' + bi("알아요", "知道") + "</button>" +
        '<button type="button" class="btn" data-action="card-next">' + bi("다음", "下一个") + "</button>" +
      "</div>" +
      '<p class="kbd-hint">' + bi("카드 클릭 또는", "点击卡片或按") + " <kbd>Space</kbd> " +
        bi("로 뒤집기", "翻转") + " · " + bi("단어", "单词") + " " + (idx + 1) + "/" + total + "</p>";
  }

  function moveCard(delta) {
    var total = state.deck.order.length;
    if (!total) return;
    state.deck.i = (state.deck.i + delta + total) % total;
    state.deck.flipped = false;
    render();
  }

  /* ---------------- 퀴즈 / 测验 ---------------- */
  function quizPool(cat) { return wordsOf(cat); }

  function buildQuiz(cat, count) {
    var pool = quizPool(cat);
    if (!pool.length) pool = WORDS.slice();
    var picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    var questions = picked.map(function (w, i) {
      var dir = i % 2 === 0 ? "ko2zh" : "zh2ko";
      var answer = dir === "ko2zh" ? w.zh : w.ko;
      var sameCat = pool.filter(function (x) { return x.id !== w.id; });
      var others = shuffle(sameCat.length >= 3 ? sameCat : WORDS.filter(function (x) { return x.id !== w.id; }));
      var options = [answer];
      for (var k = 0; k < others.length && options.length < 4; k++) {
        var candidate = dir === "ko2zh" ? others[k].zh : others[k].ko;
        if (options.indexOf(candidate) === -1) options.push(candidate);
      }
      return { word: w, dir: dir, answer: answer, options: shuffle(options) };
    });
    return { cat: cat, count: questions.length, questions: questions, i: 0, correct: 0, chosen: null, records: [], done: false };
  }

  function renderQuiz() {
    if (!state.quiz) return renderQuizSetup();

    var quiz = state.quiz;
    if (quiz.done) return renderQuizResult(quiz);

    var q = quiz.questions[quiz.i];
    var word = q.word;
    var answered = quiz.chosen !== null;
    var isKo2Zh = q.dir === "ko2zh";

    var optionsHtml = q.options.map(function (opt, i) {
      var cls = "option";
      if (answered) {
        if (opt === q.answer) cls += " correct";
        else if (opt === quiz.chosen) cls += " wrong";
      }
      return '<button type="button" class="' + cls + '" data-action="quiz-answer" data-value="' + esc(opt) + '"' +
        (answered ? " disabled" : "") + ">" +
        '<span class="idx">' + (i + 1) + "</span>" +
        "<span>" + esc(opt) + "</span>" +
        "</button>";
    }).join("");

    var feedback = "";
    if (answered) {
      var ok = quiz.chosen === q.answer;
      feedback = '<div class="feedback show ' + (ok ? "ok" : "bad") + '">' +
        (ok ? bi("정답입니다! 잘했어요.", "回答正确！做得很好。") : bi("아쉬워요. 정답은 " + q.answer + " 입니다.", "很可惜，正确答案是 " + q.answer + "。")) +
        "<br><small>" + esc(word.ko) + " — " + esc(word.zh) + " (" + esc(word.px) + ") · " + esc(word.exKo) + " / " + esc(word.exZh) + "</small>" +
        "</div>";
    }

    return '' +
      '<div class="quiz-top">' +
        '<span class="meta">' + bi("문제", "题目") + " " + (quiz.i + 1) + " / " + quiz.count + "　·　" + catLabel(quiz.cat) + "</span>" +
        '<span class="score">' + bi("정답", "答对") + " " + quiz.correct + "</span>" +
      "</div>" +
      '<section class="card question-card">' +
        '<div class="q-prompt-label">' + (isKo2Zh ? bi("다음 단어의 뜻을 고르세요", "请选择该单词的含义") : bi("다음 뜻에 맞는 단어를 고르세요", "请选择符合含义的单词")) + "</div>" +
        '<div class="q-word">' + esc(isKo2Zh ? word.ko : word.zh) + "</div>" +
        '<div class="q-sub">' + (isKo2Zh ? catLabel(word.cat) : esc(word.px)) + "</div>" +
        '<div class="options">' + optionsHtml + "</div>" +
        feedback +
        (answered
          ? '<div style="margin-top:16px;text-align:right"><button type="button" class="btn primary" data-action="quiz-next">' +
            (quiz.i + 1 >= quiz.count ? bi("결과 보기", "查看结果") : bi("다음 문제", "下一题")) + "</button></div>"
          : "") +
      "</section>";
  }

  function renderQuizSetup() {
    var chips = CATEGORIES.map(function (c) {
      return '<button type="button" class="chip' + (c.id === state.quizSetupCat ? " active" : "") +
        '" data-action="quiz-cat" data-cat="' + c.id + '">' + c.icon + " " + bi(c.ko, c.zh) + "</button>";
    }).join("");

    var counts = [5, 10, 15].map(function (n) {
      return '<button type="button" class="chip' + (n === state.quizCount ? " active" : "") +
        '" data-action="quiz-count" data-count="' + n + '">' + n + bi("문제", "题") + "</button>";
    }).join("");

    var pool = quizPool(state.quizSetupCat).length;
    var maxCount = Math.min(state.quizCount, pool);

    return '' +
      '<section class="card quiz-start">' +
        "<h2>" + bi("퀴즈로 실력 확인", "用测验检验实力") + "</h2>" +
        "<p>" + bi("4개 보기 중 정답을 고르세요. 방향은 한국어→중국어와 중국어→한국어가 번갈아 나옵니다.",
          "从四个选项中选出正确答案，题目会在韩→中和中→韩之间交替出现。") + "</p>" +
        '<div class="quiz-setup">' +
          '<div class="group"><span>' + bi("범위", "范围") + '</span><div class="chip-row">' + chips + "</div></div>" +
          '<div class="group"><span>' + bi("문제 수", "题目数量") + '</span><div class="chip-row">' + counts + "</div></div>" +
        "</div>" +
        '<button type="button" class="btn primary" data-action="quiz-start">' +
          bi("퀴즈 시작", "开始测验") + " (" + maxCount + bi("문제", "题") + ")</button>" +
      "</section>";
  }

  function renderQuizResult(quiz) {
    var total = quiz.count;
    var score = quiz.correct;
    var rate = pct(score, total);
    var wrong = quiz.records.filter(function (r) { return !r.correct; });

    var wrongHtml = "";
    if (wrong.length) {
      wrongHtml = '<div class="wrong-list"><h4>' + bi("틀린 문제 다시 보기", "复习错题") + "</h4>" +
        wrong.map(function (r) {
          var prompt = r.dir === "ko2zh" ? r.word.ko : r.word.zh;
          return '<div class="wrong-item"><span>' + esc(prompt) + '</span><span class="right">' + esc(r.answer) + "</span></div>";
        }).join("") + "</div>";
    } else {
      wrongHtml = '<p class="score-sub">' + bi("모두 정답입니다! 완벽해요.", "全部答对！非常棒。") + "</p>";
    }

    return '' +
      '<section class="card result">' +
        '<div class="score-big">' + score + " / " + total + "</div>" +
        '<p class="score-sub">' + bi("정답률", "正确率") + " " + rate + "% · " +
          bi("틀린 문제", "错题") + " " + bi(wrong.length + "개", wrong.length + " 个") + "</p>" +
        '<div class="actions">' +
          '<button type="button" class="btn primary" data-action="quiz-restart">' + bi("다시 풀기", "再测一次") + "</button>" +
          '<button type="button" class="btn" data-action="quiz-new">' + bi("설정으로", "返回设置") + "</button>" +
          '<button type="button" class="btn ghost" data-action="go-home">' + bi("홈으로", "返回首页") + "</button>" +
        "</div>" +
        wrongHtml +
      "</section>";
  }

  function answerQuiz(value) {
    var quiz = state.quiz;
    if (!quiz || quiz.done || quiz.chosen !== null) return;
    var q = quiz.questions[quiz.i];
    quiz.chosen = value;
    var ok = value === q.answer;
    if (ok) quiz.correct++;
    quiz.records.push({ word: q.word, correct: ok, answer: q.answer, dir: q.dir });
    recordAnswer(q.word.id, ok);
    render();
  }

  function nextQuiz() {
    var quiz = state.quiz;
    if (!quiz) return;
    if (quiz.i + 1 >= quiz.count) {
      quiz.done = true;
    } else {
      quiz.i++;
      quiz.chosen = null;
    }
    render();
  }

  /* ---------------- 단어장 / 单词表 ---------------- */
  function filteredWords() {
    var q = state.list.q.trim().toLowerCase();
    return wordsOf(state.list.cat).filter(function (w) {
      if (!q) return true;
      return (w.ko + " " + w.zh + " " + w.px).toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderList() {
    var chips = CATEGORIES.map(function (c) {
      return '<button type="button" class="chip' + (c.id === state.list.cat ? " active" : "") +
        '" data-action="list-cat" data-cat="' + c.id + '">' + c.icon + " " + bi(c.ko, c.zh) + "</button>";
    }).join("");

    return '' +
      '<div class="list-toolbar">' +
        '<div class="search-wrap"><input id="searchInput" type="search" value="' + esc(state.list.q) +
          '" placeholder="' + esc("검색 / 搜索") + '" aria-label="' + esc("검색 / 搜索") + '" /></div>' +
      "</div>" +
      '<div class="chip-row" style="margin-bottom:16px">' + chips + "</div>" +
      '<div id="wordGrid" class="word-grid">' + wordGridHtml() + "</div>";
  }

  function wordGridHtml() {
    var list = filteredWords();
    if (!list.length) {
      return '<div class="empty">' + bi("검색 결과가 없습니다.", "没有找到相关结果。") + "</div>";
    }
    return list.map(function (w) {
      var starOn = state.favorites.indexOf(w.id) !== -1;
      var seen = state.progress[w.id];
      return '<article class="word-item">' +
        '<div class="head"><div><div class="ko">' + esc(w.ko) + '</div><div class="zh">' + esc(w.zh) +
          '</div><div class="px">' + esc(w.px) + "</div></div>" +
          '<button type="button" class="star' + (starOn ? " on" : "") + '" data-action="star" data-id="' + w.id +
          '" aria-label="' + esc("즐겨찾기 / 收藏") + '">' + (starOn ? "⭐" : "☆") + "</button></div>" +
        '<div class="ex">' + esc(w.exKo) + " / " + esc(w.exZh) + "</div>" +
        '<span class="badge">' + catLabel(w.cat) + (seen ? " · " + bi("학습함", "已学") : "") + "</span>" +
        "</article>";
    }).join("");
  }

  /* ---------------- 렌더링 / 渲染 ---------------- */
  function render() {
    var html = "";
    if (state.view === "home") html = renderHome();
    else if (state.view === "cards") html = renderCards();
    else if (state.view === "quiz") html = renderQuiz();
    else html = renderList();

    $("#app").innerHTML = html;

    $$(".tab").forEach(function (tab) {
      var active = tab.getAttribute("data-view") === state.view;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function setView(view) {
    state.view = view;
    if (view === "cards") {
      ensureDeck();
    }
    if (view === "home" && state.quiz && state.quiz.done) {
      // 결과 화면은 유지 / 保留结果画面
    }
    render();
  }

  function toggleStar(id) {
    var i = state.favorites.indexOf(id);
    if (i === -1) {
      state.favorites.push(id);
      toast("즐겨찾기에 추가했어요.", "已加入收藏。");
    } else {
      state.favorites.splice(i, 1);
      toast("즐겨찾기에서 뺐어요.", "已取消收藏。");
    }
    saveState();
  }

  /* ---------------- 이벤트 / 事件 ---------------- */
  function bindEvents() {
    // 상단 탭 / 顶部标签
    $$(".tab").forEach(function (tab) {
      tab.addEventListener("click", function () { setView(tab.getAttribute("data-view")); });
    });

    // 테마 / 主题
    var themeBtn = $("#themeToggle");
    themeBtn.addEventListener("click", function () {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
    });

    // 발음 on/off / 发音开关
    var ttsBtn = $("#ttsToggle");
    ttsBtn.addEventListener("click", function () {
      state.settings.tts = !state.settings.tts;
      ttsBtn.setAttribute("aria-pressed", state.settings.tts ? "true" : "false");
      saveState();
      toast(state.settings.tts ? "발음을 켰어요." : "발음을 껐어요.",
            state.settings.tts ? "已开启发音。" : "已关闭发音。");
    });

    // 앱 영역 위임 / 应用区委托
    var app = $("#app");

    app.addEventListener("click", function (event) {
      var target = event.target.closest("[data-action]");
      if (!target) return;
      var action = target.getAttribute("data-action");

      if (action === "go-cards") { setView("cards"); return; }
      if (action === "go-home") { setView("home"); return; }

      if (action === "flip" || action === "card-flip") {
        state.deck.flipped = !state.deck.flipped;
        var card = $(".flip-card");
        if (card) card.classList.toggle("flipped", state.deck.flipped);
        return;
      }
      if (action === "card-next") { moveCard(1); return; }
      if (action === "card-prev") { moveCard(-1); return; }
      if (action === "deck-cat") {
        buildDeck(target.getAttribute("data-cat"));
        render();
        return;
      }
      if (action === "speak") {
        var word = wordById(state.deck.order[state.deck.i]);
        if (word) {
          speak(word.ko, "ko-KR");
          window.setTimeout(function () { speak(word.zh, "zh-CN"); }, 700);
        }
        return;
      }
      if (action === "card-yes" || action === "card-no") {
        var current = wordById(state.deck.order[state.deck.i]);
        if (!current) return;
        var correct = action === "card-yes";
        recordAnswer(current.id, correct);
        if (correct) toast("좋아요! 다음 카드로 넘어갈게요.", "很好！进入下一张卡片。");
        else toast("괜찮아요. 다시 볼 수 있어요.", "没关系，可以再复习。");
        moveCard(1);
        return;
      }

      if (action === "quiz-cat") {
        state.quizSetupCat = target.getAttribute("data-cat");
        render();
        return;
      }
      if (action === "quiz-count") {
        state.quizCount = parseInt(target.getAttribute("data-count"), 10) || 10;
        render();
        return;
      }
      if (action === "quiz-start") {
        state.quiz = buildQuiz(state.quizSetupCat, state.quizCount);
        render();
        return;
      }
      if (action === "quiz-answer") {
        answerQuiz(target.getAttribute("data-value"));
        return;
      }
      if (action === "quiz-next") { nextQuiz(); return; }
      if (action === "quiz-restart") {
        state.quiz = buildQuiz(state.quiz.cat, state.quiz.count);
        render();
        return;
      }
      if (action === "quiz-new") {
        state.quiz = null;
        render();
        return;
      }

      if (action === "star") {
        var id = target.getAttribute("data-id");
        toggleStar(id);
        var grid = $("#wordGrid");
        if (grid) grid.innerHTML = wordGridHtml();
        else render();
        return;
      }
      if (action === "list-cat") {
        state.list.cat = target.getAttribute("data-cat");
        render();
        return;
      }
    });

    app.addEventListener("input", function (event) {
      if (event.target && event.target.id === "searchInput") {
        state.list.q = event.target.value;
        var grid = $("#wordGrid");
        if (grid) grid.innerHTML = wordGridHtml();
      }
    });

    // 키보드 단축키 / 键盘快捷键
    document.addEventListener("keydown", function (event) {
      if (event.target && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
      if (state.view === "cards") {
        if (event.code === "Space") {
          event.preventDefault();
          state.deck.flipped = !state.deck.flipped;
          var card = $(".flip-card");
          if (card) card.classList.toggle("flipped", state.deck.flipped);
        } else if (event.key === "ArrowRight") { moveCard(1); }
        else if (event.key === "ArrowLeft") { moveCard(-1); }
      }
      if (state.view === "quiz" && state.quiz && !state.quiz.done && state.quiz.chosen === null) {
        var n = parseInt(event.key, 10);
        if (n >= 1 && n <= 4) {
          var btns = $$(".option");
          if (btns[n - 1]) btns[n - 1].click();
        }
      }
      if (state.view === "quiz" && state.quiz && state.quiz.chosen !== null && event.key === "Enter") {
        nextQuiz();
      }
    });
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.settings.theme);
  }

  /* ---------------- 시작 / 启动 ---------------- */
  function init() {
    loadState();
    state.quizSetupCat = "all";
    state.quizCount = 10;
    applyTheme();
    $("#ttsToggle").setAttribute("aria-pressed", state.settings.tts ? "true" : "false");
    bindEvents();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
