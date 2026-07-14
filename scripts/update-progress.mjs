import { readFile, writeFile } from "node:fs/promises";

const sourceUrl = "https://www.vscc.org.tw/Home/Content/4562";
const statusPath = new URL("../site/status.json", import.meta.url);

function decodeEntities(value) {
  const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, code) => {
    if (code.startsWith("#x")) return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
    return named[code.toLowerCase()] ?? entity;
  });
}

function htmlToText(html) {
  return decodeEntities(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<\/(?:p|li|div|h[1-6]|tr)>/gi, "\n")
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/\r/g, ""),
  )
    .split("\n")
    .map((line) => line.replace(/[\t ]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

let previous = {
  activeStep: 1,
  officialUpdatedAt: "2026-07-09 09:16:06",
  sourceUrl,
};

try {
  previous = { ...previous, ...JSON.parse(await readFile(statusPath, "utf8")) };
} catch {}

let next;
try {
  const response = await fetch(sourceUrl, {
    headers: {
      accept: "text/html,application/xhtml+xml",
      "user-agent": "Mozilla/5.0 (compatible; FSDProgressTracker/1.0; GitHub Pages)",
    },
  });
  if (!response.ok) throw new Error(`VSCC returned ${response.status}`);

  const text = htmlToText(await response.text());
  const activeStep = text.match(/(?:^|\n)\s*([1-4])\s*[.．、]\s*[^\n]*?\(?目前進度\)?/m)?.[1];
  const officialUpdatedAt = text.match(/更新日期\s*[：:]\s*(\d{4}[-/]\d{2}[-/]\d{2}(?:\s+\d{2}:\d{2}:\d{2})?)/)?.[1];
  if (!activeStep) throw new Error("No current-progress marker found");

  next = {
    activeStep: Number(activeStep),
    officialUpdatedAt: officialUpdatedAt ?? previous.officialUpdatedAt,
    checkedAt: new Date().toISOString(),
    sourceReachable: true,
    sourceUrl,
  };
  console.log(`VSCC stage ${next.activeStep}; official update ${next.officialUpdatedAt}`);
} catch (error) {
  next = {
    ...previous,
    checkedAt: new Date().toISOString(),
    sourceReachable: false,
    sourceUrl,
  };
  console.warn(`Using last known status: ${error instanceof Error ? error.message : String(error)}`);
}

await writeFile(statusPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
