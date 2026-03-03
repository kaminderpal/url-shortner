const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const CODE_LENGTH = 6;

const urlByCode = new Map();
const codeByUrl = new Map();

function generateCode() {
  let out = "";
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    const idx = Math.floor(Math.random() * ALPHABET.length);
    out += ALPHABET[idx];
  }
  return out;
}

function createShortCode(longUrl) {
  if (codeByUrl.has(longUrl)) {
    return codeByUrl.get(longUrl);
  }

  let code = generateCode();
  while (urlByCode.has(code)) {
    code = generateCode();
  }

  urlByCode.set(code, longUrl);
  codeByUrl.set(longUrl, code);
  return code;
}

function getLongUrl(code) {
  return urlByCode.get(code);
}

module.exports = {
  createShortCode,
  getLongUrl,
};
