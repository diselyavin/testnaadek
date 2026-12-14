(() => {
  const data = window.TEST_DATA;
  const $ = (id) => document.getElementById(id);
  let index = 0;
  const answers = Array(data.questions.length).fill(null);

  $("begin").addEventListener("click", () => {
    $("start").hidden = true;
    $("quiz").hidden = false;
    renderQuestion();
    window.scrollTo({top: 0, behavior: "smooth"});
  });

  function renderQuestion() {
    const q = data.questions[index];
    $("scaleName").textContent = q.scaleTitle;
    $("qNumber").textContent = `ВОПРОС ${index + 1} / 50`;
    $("questionText").textContent = q.text;
    $("progressText").textContent = `Вопрос ${index + 1} из ${data.questions.length}`;
    const pct = Math.round(((index + 1) / data.questions.length) * 100);
    $("progressPct").textContent = `${pct}%`;
    $("progressBar").style.width = `${pct}%`;
    document.querySelectorAll(".answer").forEach(btn => {
      const val = Number(btn.dataset.value);
      btn.classList.toggle("selected", answers[index] === val);
      btn.setAttribute("aria-pressed", answers[index] === val ? "true" : "false");
    });
    $("prev").disabled = index === 0;
    $("prev").style.opacity = index === 0 ? ".4" : "1";
    $("next").disabled = answers[index] === null;
    $("next").textContent = index === data.questions.length - 1 ? "Посмотреть результат →" : "Далее →";
  }

  document.querySelectorAll(".answer").forEach(btn => {
    btn.addEventListener("click", () => {
      answers[index] = Number(btn.dataset.value);
      renderQuestion();
    });
  });
  $("prev").addEventListener("click", () => {
    if (index > 0) { index--; renderQuestion(); }
  });
  $("next").addEventListener("click", () => {
    if (answers[index] === null) return;
    if (index < data.questions.length - 1) { index++; renderQuestion(); }
    else showResults();
  });

  function normalizedScore(items) {
    const total = items.reduce((sum, q) => {
      const raw = answers[q.id - 1];
      return sum + (q.reverse ? 6 - raw : raw);
    }, 0);
    const min = items.length;
    const max = items.length * 5;
    return Math.round(((total - min) / (max - min)) * 100);
  }

  function showResults() {
    const results = data.scales.map(scale => ({
      ...scale,
      score: normalizedScore(data.questions.filter(q => q.scale === scale.id))
    }));
    const core = results.filter(s => s.id !== "suppression");
    const overall = Math.round(core.reduce((a, s) => a + s.score, 0) / core.length);
    $("overallScore").innerHTML = `${overall}<small>/100</small>`;
    $("scaleResults").innerHTML = results.map(s => {
      const desc = s.id === "suppression"
        ? "Выше = чаще отмечено сокрытие или сдерживание выражения эмоций; это не шкала «лучше–хуже»."
        : "Выше = чаще отмечены навыки, описанные в этой шкале; это не нормативная оценка.";
      return `<article class="scale-card ${s.id === "suppression" ? "suppression" : ""}">
        <h3>${escapeHtml(s.title)}</h3>
        <div class="scale-score">${s.score}<small> / 100</small></div>
        <div class="bar"><span style="width:${s.score}%"></span></div>
        <p>${desc}</p>
      </article>`;
    }).join("");
    $("quiz").hidden = true;
    $("results").hidden = false;
    window.scrollTo({top: 0, behavior: "smooth"});
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  $("print").addEventListener("click", () => window.print());
  $("restart").addEventListener("click", () => {
    answers.fill(null); index = 0;
    $("results").hidden = true; $("start").hidden = false;
    window.scrollTo({top: 0, behavior: "smooth"});
  });
})();