const steps = [
  {
    title: "提出道路測試計畫",
    hero: "道路測試計畫<br><em>審查中</em>",
    summary: "業者已提出道路測試計畫，車安中心正在審查；尚未開始實際道路測試，也尚未核准提供車主使用。",
    detail: "車安中心近期將邀集主管機關與專家學者召開技術審議會議，優先檢視道路測試計畫。",
    done: "台灣特斯拉已向車安中心提出道路測試計畫。",
    current: "車安中心審查測試計畫，並準備技術審議會議。",
    next: "道路測試、報告審查、最終核定與提供車主使用。",
  },
  {
    title: "完成審查並報請核定",
    hero: "道路測試計畫<br><em>核定階段</em>",
    summary: "測試計畫審查完成並進入交通部核定及依核定內容展開道路測試的階段。",
    detail: "審查完成並報請交通部核定，業者依核定之測試計畫展開測試。",
    done: "道路測試計畫審查程序已完成。",
    current: "報請交通部核定，並依核定計畫展開測試。",
    next: "完成測試、提交安全驗證報告與最終審驗。",
  },
  {
    title: "完成測試並提交報告",
    hero: "安全驗證報告<br><em>審查中</em>",
    summary: "業者完成道路測試，並提出相關安全驗證測試報告接受審查。",
    detail: "道路測試已完成，安全驗證測試報告進入審查程序。",
    done: "道路測試計畫核定與道路測試已完成。",
    current: "車安中心審查安全驗證測試報告。",
    next: "交通部最終核定與型式安全審驗。",
  },
  {
    title: "最終核定與審驗",
    hero: "最終核定審驗<br><em>進行中</em>",
    summary: "案件進入交通部核定與型式安全審驗；完成並取得合格證後，才可依核定內容提供使用。",
    detail: "審查完成報請交通部核定，並辦理型式安全審驗與合格證核發。",
    done: "道路測試與安全驗證報告審查已完成。",
    current: "交通部核定及型式安全審驗程序。",
    next: "完成核定及取證後，才可依核定內容提供車主使用。",
  },
];

function formatTaipei(iso) {
  if (!iso) return "尚無紀錄";
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

function render(status) {
  const stage = Math.min(4, Math.max(1, Number(status.activeStep) || 1));
  const content = steps[stage - 1];
  document.querySelector("#step-number").textContent = String(stage).padStart(2, "0");
  document.querySelector("#current-step-title").textContent = content.title;
  document.querySelector("#current-step-detail").textContent = content.detail;
  document.querySelector("#hero-title").innerHTML = content.hero;
  document.querySelector("#hero-summary").innerHTML = `目前位於四階段流程的第 <strong>${stage}</strong> 階段。${content.summary}`;
  document.querySelector("#official-updated").textContent = status.officialUpdatedAt || "官方頁面未標示";
  document.querySelector("#checked-at").textContent = formatTaipei(status.checkedAt);
  document.querySelector("#meaning-done").textContent = content.done;
  document.querySelector("#meaning-current").textContent = content.current;
  document.querySelector("#meaning-next").textContent = content.next;

  document.querySelectorAll("[data-stage]").forEach((item) => {
    const itemStage = Number(item.dataset.stage);
    const state = itemStage < stage ? "done" : itemStage === stage ? "current" : "upcoming";
    item.className = state;
    const label = item.querySelector(".stage-label");
    label.className = `stage-label ${state}-label`;
    label.textContent = state === "done" ? "已完成" : state === "current" ? "目前進度" : "尚未進入";
  });

  const chip = document.querySelector("#live-chip");
  const eyebrow = document.querySelector(".eyebrow");
  if (status.sourceReachable === false) {
    chip.textContent = "上次資料";
    chip.classList.add("stale");
    eyebrow.classList.add("stale");
    document.querySelector("#source-health").textContent = "官方頁面暫時無法連線，顯示上次結果";
  }
}

fetch(`./status.json?ts=${Date.now()}`, { cache: "no-store" })
  .then((response) => {
    if (!response.ok) throw new Error("status unavailable");
    return response.json();
  })
  .then(render)
  .catch(() => {
    document.querySelector("#live-chip").textContent = "內建資料";
    document.querySelector("#live-chip").classList.add("stale");
    document.querySelector("#checked-at").textContent = "暫時無法取得";
  });

document.querySelector("#refresh-button").addEventListener("click", () => window.location.reload());
