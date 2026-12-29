/* 압축 없는 ZIP 만들기. PNG는 이미 압축돼 있어 그대로 담습니다. */
(function (root) {
  const table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const crc32 = bytes => {
    let c = 0xffffffff;
    for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  // fields: [값, 바이트 수] 목록을 리틀 엔디언으로 기록
  const pack = fields => {
    const out = [];
    for (const [v, size] of fields) for (let i = 0; i < size; i++) out.push((v >>> (8 * i)) & 255);
    return Uint8Array.from(out);
  };

  function makeZip(files, now = new Date()) {
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const body = [], central = [];
    let offset = 0, centralSize = 0;
    for (const { name, data } of files) {
      const n = new TextEncoder().encode(name);
      const common = [[20, 2], [0x0800, 2], [0, 2], [time, 2], [date, 2], [crc32(data), 4],
        [data.length, 4], [data.length, 4], [n.length, 2], [0, 2]];
      const local = pack([[0x04034b50, 4], ...common]);
      const entry = pack([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]);
      body.push(local, n, data);
      central.push(entry, n);
      offset += local.length + n.length + data.length;
      centralSize += entry.length + n.length;
    }
    const end = pack([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2],
      [centralSize, 4], [offset, 4], [0, 2]]);
    const parts = [...body, ...central, end];
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }

  if (typeof module !== 'undefined') module.exports = { makeZip, crc32 };
  else root.makeZip = makeZip;
})(this);
