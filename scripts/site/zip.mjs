// A zip writer with fixed timestamps, so the same files give the same bytes on every run.
import zlib from 'node:zlib';

const DOS_DATE_1980_01_01 = 0x21;
const UTF8_NAMES = 0x0800;

function header(signature, size, fields) {
  const out = Buffer.alloc(size);
  out.writeUInt32LE(signature, 0);
  for (const [offset, value, bytes] of fields) out.writeUIntLE(value, offset, bytes);
  return out;
}

export function zip(entries) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name);
    const packed = zlib.deflateRawSync(data, { level: 9 });
    const stored = packed.length >= data.length;
    const body = stored ? data : packed;
    // version, flags, method, time, date, crc, packed size, size, name length
    const common = (at) => [[at, 20, 2], [at + 2, UTF8_NAMES, 2], [at + 4, stored ? 0 : 8, 2], [at + 8, DOS_DATE_1980_01_01, 2], [at + 10, zlib.crc32(data), 4], [at + 14, body.length, 4], [at + 18, data.length, 4], [at + 22, nameBytes.length, 2]];
    const head = header(0x04034b50, 30, common(4));
    local.push(head, nameBytes, body);
    central.push(header(0x02014b50, 46, [[4, 20, 2], ...common(6), [42, offset, 4]]), nameBytes);
    offset += head.length + nameBytes.length + body.length;
  }
  const directory = Buffer.concat(central);
  const end = header(0x06054b50, 22, [[8, entries.length, 2], [10, entries.length, 2], [12, directory.length, 4], [16, offset, 4]]);
  return Buffer.concat([...local, directory, end]);
}
