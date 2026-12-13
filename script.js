const textInput = document.getElementById("textInput");
const wordCountEl = document.getElementById("wordCount");
const charCountEl = document.getElementById("charCount");
const charNoSpaceCountEl = document.getElementById("charNoSpaceCount");
const sentenceCountEl = document.getElementById("sentenceCount");
const paragraphCountEl = document.getElementById("paragraphCount");
const readTimeEl = document.getElementById("readTime");
const keywordTableBody = document.getElementById("keywordTableBody");

const themeToggle = document.getElementById("themeToggle");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");
const upperBtn = document.getElementById("upperBtn");
const lowerBtn = document.getElementById("lowerBtn");
const titleBtn = document.getElementById("titleBtn");
const tabBtns = document.querySelectorAll(".tab-btn");

let currentNgram = 1;

const stopWords = new Set([
  "the", "and", "to", "of", "a", "in", "is", "that", "for", "it",
  "as", "was", "with", "on", "are", "by", "be", "this", "have", "from",
  "or", "one", "had", "but", "not", "what", "all", "were", "we", "when",
  "your", "can", "said", "there", "use", "an", "each", "which", "she",
  "do", "how", "their", "if", "will", "up", "other", "about", "out", "many",
  "then", "them", "these", "so", "some", "her", "would", "make", "like",
  "him", "into", "time", "has", "look", "two", "more", "go", "see", "no",
  "way", "could", "my", "than", "first", "been", "call", "who", "its", "now"
]);

window.addEventListener("DOMContentLoaded", () => {
  const savedText = localStorage.getItem("wc_saved_text");
  if (savedText) {
    textInput.value = savedText;
  }
  if (localStorage.getItem("wc_theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️ Light";
  }
  updateAll();
});

function updateAll() {
  const text = textInput.value;
  localStorage.setItem("wc_saved_text", text);

  const charCount = text.length;
  const charNoSpace = text.replace(/\s+/g, "").length;
  const wordsArray = text.trim().match(/\b[a-zA-Z0-9'-]+\b/g) || [];
  const totalWords = wordsArray.length;

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = text.split(/\n+/).filter(p => p.trim().length > 0);

  const totalSeconds = Math.round((totalWords / 200) * 60);
  let readTimeText = "0s";
  if (totalSeconds > 0 && totalSeconds < 60) {
    readTimeText = `${totalSeconds}s`;
  } else if (totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    readTimeText = secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }

  wordCountEl.textContent = totalWords;
  charCountEl.textContent = charCount;
  charNoSpaceCountEl.textContent = charNoSpace;
  sentenceCountEl.textContent = sentences.length;
  if (paragraphCountEl) {
    paragraphCountEl.textContent = paragraphs.length;
  }
  readTimeEl.textContent = readTimeText;

  updateLimit("meta", charCount, 160);
  updateLimit("yt", charCount, 100);
  updateLimit("x", charCount, 280);
  updateLimit("ig", charCount, 2200);

  updateKeywordDensity(wordsArray, totalWords);
}

function updateLimit(prefix, count, max) {
  const countEl = document.getElementById(`${prefix}Count`);
  const barEl = document.getElementById(`${prefix}Bar`);
  if (!countEl || !barEl) return;

  countEl.textContent = `${count} / ${max}`;
  const pct = Math.min((count / max) * 100, 100);
  barEl.style.width = `${pct}%`;
  if (count > max) {
    barEl.classList.add("over");
  } else {
    barEl.classList.remove("over");
  }
}

function updateKeywordDensity(wordsArray, totalWords) {
  if (totalWords === 0) {
    keywordTableBody.innerHTML = `<tr><td colspan="3" class="empty-msg">Type or paste text above to analyze keyword density.</td></tr>`;
    return;
  }

  const frequency = {};

  if (currentNgram === 1) {
    wordsArray.forEach(word => {
      const clean = word.toLowerCase();
      if (clean.length > 2 && !stopWords.has(clean)) {
        frequency[clean] = (frequency[clean] || 0) + 1;
      }
    });
  } else {
    for (let i = 0; i < wordsArray.length - 1; i++) {
      const w1 = wordsArray[i].toLowerCase();
      const w2 = wordsArray[i + 1].toLowerCase();
      if (!stopWords.has(w1) && !stopWords.has(w2) && w1.length > 2 && w2.length > 2) {
        const phrase = `${w1} ${w2}`;
        frequency[phrase] = (frequency[phrase] || 0) + 1;
      }
    }
  }

  const sorted = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  if (sorted.length === 0) {
    keywordTableBody.innerHTML = `<tr><td colspan="3" class="empty-msg">Not enough keywords found yet.</td></tr>`;
    return;
  }

  keywordTableBody.innerHTML = sorted
    .map(([phrase, count]) => {
      const density = ((count * currentNgram / totalWords) * 100).toFixed(1);
      return `
        <tr>
          <td><strong>${phrase}</strong></td>
          <td>${count}</td>
          <td>${density}%</td>
        </tr>
      `;
    })
    .join("");
}

textInput.addEventListener("input", updateAll);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("wc_theme", isDark ? "dark" : "light");
    themeToggle.textContent = isDark ? "☀️ Light" : "🌙 Dark";
  });
}

if (copyBtn) {
  copyBtn.addEventListener("click", () => {
    if (!textInput.value) return;
    navigator.clipboard.writeText(textInput.value);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy Text"), 1500);
  });
}

if (downloadBtn) {
  downloadBtn.addEventListener("click", () => {
    if (!textInput.value) return;
    const blob = new Blob([textInput.value], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    textInput.value = "";
    updateAll();
  });
}

if (upperBtn) {
  upperBtn.addEventListener("click", () => {
    textInput.value = textInput.value.toUpperCase();
    updateAll();
  });
}

if (lowerBtn) {
  lowerBtn.addEventListener("click", () => {
    textInput.value = textInput.value.toLowerCase();
    updateAll();
  });
}

if (titleBtn) {
  titleBtn.addEventListener("click", () => {
    textInput.value = textInput.value.replace(/\w\S*/g, txt =>
      txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
    updateAll();
  });
}

tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    tabBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentNgram = Number(btn.dataset.ngram);
    updateAll();
  });
});
