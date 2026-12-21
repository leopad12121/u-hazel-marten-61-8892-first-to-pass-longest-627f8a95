const fs = require('fs');

// Longest palindromic substring length per line, Manacher's algorithm O(n).
function longestPalindrome(s: string): number {
  const n = s.length;
  if (n === 0) return 0;
  // d1[i] = radius count of odd palindromes centered at i
  const d1 = new Int32Array(n);
  let l = 0, r = -1, best = 1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
    d1[i] = k--;
    if (i + k > r) { l = i - k; r = i + k; }
    if (2 * d1[i] - 1 > best) best = 2 * d1[i] - 1;
  }
  // d2[i] = radius count of even palindromes centered between i-1 and i
  const d2 = new Int32Array(n);
  l = 0; r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) k++;
    d2[i] = k--;
    if (i + k > r) { l = i - k - 1; r = i + k; }
    if (2 * d2[i] > best) best = 2 * d2[i];
  }
  return best;
}

const [name] = fs.readdirSync('/input');
const text = fs.readFileSync('/input/' + name, 'utf8');
const lines = text.split('\n');
if (lines.length && lines[lines.length - 1] === '') lines.pop();
const out = lines.map(longestPalindrome).join('\n') + '\n';
fs.mkdirSync('/output', { recursive: true });
fs.writeFileSync('/output/' + name.slice(0, -2) + 'out', out);
