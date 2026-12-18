// 개발용: src/*.js 를 합쳐 내부 함수까지 꺼내 쓰고, PNG 로 시트를 뽑는다.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const SRC = path.join(__dirname, '..', 'src');
function loadInternals() {
  const files = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).sort();
  let code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
  const names = ['M','CI','Raster','rasterToRGBA','scaleRGBA','buildPalette','ELEMENTS','BODIES','WEAPONS','SHIELDS','SHOULDERS','HELMS','ANIMS','ANIM_ORDER','renderBiped','bakeSpec','normSpec','specKey','BOSSES','bakeBoss','findBoss','findBody','scaleBody','uniformFrames','CATALOG','buildCatalog','R10_ROWS','R10_BOSSES','PACK_API'];
  code += '\n;module.exports={' + names.map(n => n + ':typeof ' + n + '!=="undefined"?' + n + ':null').join(',') + '};';
    'renderAny:typeof renderAny!=="undefined"?renderAny:null, BOSSES:typeof BOSSES!=="undefined"?BOSSES:null, renderBoss:typeof renderBoss!=="undefined"?renderBoss:null, bakeBoss:typeof bakeBoss!=="undefined"?bakeBoss:null, API:typeof API!=="undefined"?API:null};';
  const tmp = '/tmp/dp/dev-bundle.js';
  fs.writeFileSync(tmp, code);
  delete require.cache[tmp];
  return require(tmp);
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function writePNG(file, w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
}
// 간단한 캔버스: 배경 + 스프라이트 붙이기(알파 합성)
function Sheet(w, h, bg) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); const c = bg || [27, 36, 51]; for (let i = 0; i < w * h; i++) { this.d[i * 4] = c[0]; this.d[i * 4 + 1] = c[1]; this.d[i * 4 + 2] = c[2]; this.d[i * 4 + 3] = 255; } }
Sheet.prototype.blit = function (src, sw, sh, X, Y, k) {
  k = k || 1;
  for (let y = 0; y < sh * k; y++) for (let x = 0; x < sw * k; x++) {
    const si = (((y / k) | 0) * sw + ((x / k) | 0)) * 4, a = src[si + 3] / 255; if (!a) continue;
    const dx = X + x, dy = Y + y; if (dx < 0 || dy < 0 || dx >= this.w || dy >= this.h) continue;
    const di = (dy * this.w + dx) * 4;
    this.d[di] = this.d[di] * (1 - a) + src[si] * a; this.d[di + 1] = this.d[di + 1] * (1 - a) + src[si + 1] * a; this.d[di + 2] = this.d[di + 2] * (1 - a) + src[si + 2] * a;
  }
};
Sheet.prototype.rect = function (X, Y, w, h, c) { for (let y = Y; y < Y + h; y++) for (let x = X; x < X + w; x++) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; } };
Sheet.prototype.save = function (f) { writePNG(f, this.w, this.h, this.d); };
module.exports = { loadInternals, writePNG, Sheet };
