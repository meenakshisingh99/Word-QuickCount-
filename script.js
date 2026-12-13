const textInput = document.getElementById("textInput");
const wordCountEl = document.getElementById("wordCount");
const charCountEl = document.getElementById("charCount");
const charNoSpaceCountEl = document.getElementById("charNoSpaceCount");
const sentenceCountEl = document.getElementById("sentenceCount");
const readTimeEl = document.getElementById("readTime");
const keywordTableBody = document.getElementById("keywordTableBody");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");

const stopWords = new Set([
  "the", "and", "to", "of", "a", "in", "is", "that", "for", "it",
  "as", "was", "with", "on", "are", "by", "be", "this", "have", "from",
  "or", "one", "had", "but", "not", "what", "all", "were", "we", "when",
  "your", "can", "said", "there", "use", "an", "each", "which", "she",
  "do", "how", "their", "if", "will", "up", "other", "about", "out", "many"
]);

function updateStats() {
  const text = textInput.value;

  const charCount = text.length;
  const charNoSpace = text.replace(/\s+/g, "").length;

  const wordsArray = text.trim().match(/\b[a-zA-Z0-9'-]+\b/g) || [];
  const totalWords = wordsArray.length;

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = sentences.length;

  const minutes = Math.ceil(totalWords / 200);
  const readTimeText = totalWords === 0 ? "0 min" : `${minutes} min`;

  wordCountEl.textContent = totalWords;
  charCountEl.textContent = charCount;
  charNoSpaceCountEl.textContent = charNoSpace;
  sentenceCountEl.textContent = sentenceCount;
  readTimeEl.textContent = readTimeText;

  updateKeywordDensity(wordsArray, totalWords);
}

function updateKeywordDensity(wordsArray, totalWords) {
  if (totalWords === 0) {
    keywordTableBody.innerHTML = `<tr><td colspan="3" class="empty-msg">Type or paste text above to see keyword density.</td></tr>`;
    return;
  }

  const frequency = {};
  wordsArray.forEach(word => {
    const cleanWord = word.toLowerCase();
    if (cleanWord.length > 2 && !stopWords.has(cleanWord)) {
      frequency[cleanWord] = (frequency[cleanWord] || 0) + 1;
    }
  });

  const sortedKeywords = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  if (sortedKeywords.length === 0) {
    keywordTableBody.innerHTML = `<tr><td colspan="3" class="empty-msg">No significant keywords found yet.</td></tr>`;
    return;
  }

  keywordTableBody.innerHTML = sortedKeywords
    .map(([word, count]) => {
      const density = ((count / totalWords) * 100).toFixed(1);
      return `
        <tr>
          <td><strong>${word}</strong></td>
          <td>${count}</td>
          <td>${density}%</td>
        </tr>
      `;
    })
    .join("");
}

textInput.addEventListener("input", updateStats);

copyBtn.addEventListener("click", () => {
  if (!textInput.value) return;
  navigator.clipboard.writeText(textInput.value);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy Text"), 1500);
});

clearBtn.addEventListener("click", () => {
  textInput.value = "";
  updateStats();
});
