// Longest palindromic substring length for each input line.
//
// Input:  the single file /input/<id>.in
// Output: /output/<id>.out, one integer per input line.
//
// Every character counts exactly as written: spaces, punctuation and
// letter case are all significant, and an empty line answers 0.
// Manacher's algorithm gives O(n) time per line, which matters for
// lines of several thousand identical characters where expanding
// around every centre would be quadratic.

const fs = require("fs");
const path = require("path");

// Length of the longest palindromic substring of `chars`.
// `chars` is an array of single characters (code points), so that
// characters outside the BMP are treated as one character.
function longestPalindrome(chars) {
  const n = chars.length;
  if (n < 2) return n;

  let best = 1;

  // Odd-length palindromes: odd[i] = radius count around centre i,
  // meaning chars[i - odd[i] + 1 .. i + odd[i] - 1] is a palindrome
  // of length 2 * odd[i] - 1.
  const odd = new Int32Array(n);
  let left = 0;
  let right = -1; // rightmost reach of any palindrome found so far
  for (let i = 0; i < n; i++) {
    let radius = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (
      i - radius >= 0 &&
      i + radius < n &&
      chars[i - radius] === chars[i + radius]
    ) {
      radius++;
    }
    odd[i] = radius;
    if (i + radius - 1 > right) {
      left = i - radius + 1;
      right = i + radius - 1;
    }
    const length = 2 * radius - 1;
    if (length > best) best = length;
  }

  // Even-length palindromes: even[i] = radius around the gap before
  // i, meaning chars[i - even[i] .. i + even[i] - 1] is a palindrome
  // of length 2 * even[i].
  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    // No centre from here on can reach a length above 2 * (n - i),
    // so stop once that cannot beat the best length already found.
    // This halves the work on a fully palindromic line.
    if (2 * (n - i) <= best) break;
    let radius = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (
      i - radius - 1 >= 0 &&
      i + radius < n &&
      chars[i - radius - 1] === chars[i + radius]
    ) {
      radius++;
    }
    even[i] = radius;
    if (i + radius - 1 > right) {
      left = i - radius;
      right = i + radius - 1;
    }
    const length = 2 * radius;
    if (length > best) best = length;
  }

  return best;
}

function main() {
  const inputDir = "/input";
  const outputDir = "/output";

  const entries = fs.readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  if (entries.length === 0) return;
  entries.sort();

  fs.mkdirSync(outputDir, { recursive: true });

  for (const name of entries) {
    const id = name.slice(0, -".in".length);
    const raw = fs.readFileSync(path.join(inputDir, name), "utf8");

    // Split into lines. A trailing newline terminates the last line
    // rather than starting an extra empty one, while a blank line in
    // the middle (or a file that is just "\n") is a real empty line.
    let lines;
    if (raw === "") {
      lines = [];
    } else {
      lines = raw.split("\n");
      if (raw.endsWith("\n")) lines.pop();
    }

    const answers = lines.map((line) => {
      const text = line.endsWith("\r") ? line.slice(0, -1) : line;
      return String(longestPalindrome(Array.from(text)));
    });

    const output = answers.length === 0 ? "" : answers.join("\n") + "\n";
    fs.writeFileSync(path.join(outputDir, id + ".out"), output);
  }
}

main();
