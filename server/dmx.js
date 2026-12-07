const EFFECTS = { 0: 'Off', 1: 'Solid', 2: 'Slow pulse', 3: 'Gentle fade' };

function clampByte(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(255, Math.round(number))) : 0;
}

function mapDMXToState(channels = []) {
  const values = Array.from({ length: 6 }, (_, i) => clampByte(channels[i] ?? (i === 3 ? 180 : 0)));
  const [red, green, blue, brightness, videoCue, effectCode] = values;
  return {
    protocol: 'Art-Net', red, green, blue, brightness,
    brightnessPercent: Math.round((brightness / 255) * 100),
    color: formatHexColor(red, green, blue),
    videoCue, videoCueIndex: Math.max(0, videoCue - 128),
    videoEnabled: videoCue > 0, effectCode, effect: EFFECTS[effectCode] || 'Solid'
  };
}

function formatHexColor(red, green, blue) {
  return '#' + [red, green, blue].map((value) => clampByte(value).toString(16).padStart(2, '0')).join('');
}

function chooseWinningSource(sources = [], now = Date.now(), maxAgeMs = 5000) {
  const timestamps = sources.map((source) => source.lastUpdated).filter(Number.isFinite);
  const newest = timestamps.length ? Math.max(...timestamps) : now;
  const fresh = sources.filter((source) => !Number.isFinite(source.lastUpdated) || newest - source.lastUpdated <= maxAgeMs);
  return [...fresh].sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0))[0] || null;
}

function parseArtDmxPacket(packet, { source = null, priority = 50 } = {}) {
  if (!Buffer.isBuffer(packet) || packet.subarray(0, 8).toString('ascii') !== 'Art-Net\0') return { ok: false, reason: 'artnet-identifier' };
  if (packet.length < 18) return { ok: false, reason: 'artnet-length' };
  if (packet.readUInt16LE(8) !== 0x5000) return { ok: false, reason: 'artnet-opcode' };
  const universe = packet.readUInt16LE(14);
  const length = packet.readUInt16BE(16);
  if (length < 2 || length > 512 || packet.length < 18 + length) return { ok: false, reason: 'artnet-data-length' };
  return { ok: true, protocol: 'Art-Net', universe, priority, sequence: packet[12], source, channels: Array.from(packet.subarray(18, 18 + length)) };
}

function parseSacnPacket(packet, { source = null, sourceName = null, priority = 100 } = {}) {
  if (!Buffer.isBuffer(packet) || packet.subarray(4, 16).toString('ascii').replace(/\0/g, '') !== 'ASC-E1.17') return { ok: false, reason: 'sacn-root' };
  if (packet.length < 127) return { ok: false, reason: 'sacn-length' };
  const universe = packet.readUInt16BE(113);
  const count = packet.readUInt16BE(123);
  if (count < 2 || count > 513 || packet.length < 125 + count) return { ok: false, reason: 'sacn-data-length' };
  const actualName = sourceName || packet.subarray(44, 108).toString('ascii').replace(/\0/g, '').trim();
  return {
    ok: true, protocol: 'sACN', universe, priority: packet[108] || priority,
    source, sourceName: actualName, sequence: packet[111], channels: Array.from(packet.subarray(126, 125 + count))
  };
}

function createArtDmxPacket({ universe = 1, sequence = 1, channels = [] } = {}) {
  const data = Array.from(channels).slice(0, 512).map(clampByte);
  if (data.length % 2) data.push(0);
  const packet = Buffer.alloc(18 + data.length);
  packet.write('Art-Net\0', 0, 'ascii');
  packet.writeUInt16LE(0x5000, 8);
  packet.writeUInt16BE(14, 10);
  packet[12] = sequence & 0xff;
  packet[13] = 0;
  packet.writeUInt16LE(universe & 0x7fff, 14);
  packet.writeUInt16BE(data.length, 16);
  Buffer.from(data).copy(packet, 18);
  return packet;
}

function createSacnPacket({ universe = 1, priority = 100, sequence = 1, sourceName = 'Atmosphere', channels = [] } = {}) {
  const data = Array.from(channels).slice(0, 512).map(clampByte);
  const packet = Buffer.alloc(126 + data.length);
  packet.writeUInt16BE(0x0010, 0);
  packet.writeUInt16BE(0, 2);
  packet.write('ASC-E1.17\0\0\0', 4, 'ascii');
  packet.writeUInt16BE(0x7000 | (packet.length - 16), 16);
  packet.writeUInt32BE(4, 18);
  Buffer.from('00000000000040008000000000000001', 'hex').copy(packet, 22);
  packet.writeUInt16BE(0x7000 | (packet.length - 38), 38);
  packet.writeUInt32BE(2, 40);
  packet.write(sourceName.slice(0, 63), 44, 'ascii');
  packet[108] = clampByte(priority);
  packet[111] = sequence & 0xff;
  packet[112] = 0;
  packet.writeUInt16BE(universe & 0x0fff, 113);
  packet.writeUInt16BE(0x7000 | (packet.length - 115), 115);
  packet[117] = 2;
  packet[118] = 0xa1;
  packet.writeUInt16BE(0, 119);
  packet.writeUInt16BE(1, 121);
  packet.writeUInt16BE(data.length + 1, 123);
  packet[125] = 0;
  Buffer.from(data).copy(packet, 126);
  return packet;
}

module.exports = {
  mapDMXToState, formatHexColor, parseArtDmxPacket, parseSacnPacket,
  chooseWinningSource, createArtDmxPacket, createSacnPacket
};
