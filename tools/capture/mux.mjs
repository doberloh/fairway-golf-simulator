// VIDEO FILES FROM ENCODED FRAMES, with no encoder or muxer installed.
//
// The capture browser encodes frames itself (WebCodecs: H.264, VP9, AV1 in
// software, checked 18 October 2026 at 3840x2160, 60 fps), but hands back bare
// encoded frames, not a file. These two writers wrap them:
//
//   writeMp4  H.264 in an MP4, moov first ("fast start"): the masters. Every
//             editor opens it (Resolve, Premiere, Final Cut, a phone).
//   writeWebm VP9 (or AV1) in a WebM with cues: the website's clips, which
//             browsers play and loop.
//
// Both take {width, height, fps, frames: [{data: Buffer, key: boolean}]} with
// frames in order at a constant rate; writeMp4 also needs `avcC`, the decoder
// configuration WebCodecs gives with the first frame (`description`, when the
// encoder is configured with avc: {format: 'avc'}). Pure: no browser, no files
// -- each returns a Buffer. tests/capture-mux.test.mjs reads them back.

// ------------------------------------------------------------------ MP4
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
const u16 = n => { const b = Buffer.alloc(2); b.writeUInt16BE(n & 0xffff); return b; };
const u8 = n => Buffer.from([n & 0xff]);
const box = (type, ...parts) => { const body = Buffer.concat(parts.flat()); return Buffer.concat([u32(body.length + 8), Buffer.from(type, 'latin1'), body]); };
const full = (type, version, flags, ...parts) => box(type, u8(version), Buffer.from([(flags >> 16) & 255, (flags >> 8) & 255, flags & 255]), ...parts);
const zeros = n => Buffer.alloc(n);
const MATRIX = Buffer.concat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);

export function writeMp4({width, height, fps, avcC, frames}) {
  if (!frames?.length) throw Error('writeMp4: no frames');
  if (!avcC?.length) throw Error('writeMp4: no avcC (configure the encoder with avc: {format: "avc"})');
  if (!frames[0].key) throw Error('writeMp4: the first frame must be a key frame');
  const timescale = Math.round(fps * 1000), delta = 1000, duration = frames.length * delta;
  const sizes = frames.map(f => f.data.length), dataBytes = sizes.reduce((a, b) => a + b, 0);
  const big = dataBytes + 16 > 0xffffffff - 1e6;
  const moov = offset => {
    const stsd = full('stsd', 0, 0, u32(1), box('avc1', zeros(6), u16(1), zeros(16), u16(width), u16(height),
      u32(0x00480000), u32(0x00480000), u32(0), u16(1), (() => { const n = Buffer.alloc(32); const name = Buffer.from('Fairway capture'); n[0] = name.length; name.copy(n, 1); return n; })(),
      u16(0x18), u16(0xffff), box('avcC', Buffer.from(avcC))));
    const stts = full('stts', 0, 0, u32(1), u32(frames.length), u32(delta));
    const keys = frames.map((f, i) => f.key ? i + 1 : 0).filter(Boolean);
    const stss = full('stss', 0, 0, u32(keys.length), ...keys.map(u32));
    const stsz = full('stsz', 0, 0, u32(0), u32(frames.length), ...sizes.map(u32));
    const stsc = full('stsc', 0, 0, u32(1), u32(1), u32(frames.length), u32(1));
    const stco = big ? full('co64', 0, 0, u32(1), u32(Math.floor(offset / 2 ** 32)), u32(offset % 2 ** 32)) : full('stco', 0, 0, u32(1), u32(offset));
    const stbl = box('stbl', stsd, stts, stss, stsz, stsc, stco);
    const minf = box('minf', full('vmhd', 0, 1, zeros(8)), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl);
    const mdia = box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(timescale), u32(duration), u16(0x55c4), u16(0)),
      full('hdlr', 0, 0, u32(0), Buffer.from('vide'), zeros(12), Buffer.from('VideoHandler\0')), minf);
    const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(duration), zeros(8), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(width * 65536), u32(height * 65536));
    const mvhd = full('mvhd', 0, 0, u32(0), u32(0), u32(timescale), u32(duration), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(2));
    return box('moov', mvhd, box('trak', tkhd, mdia));
  };
  const ftyp = box('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso2avc1mp41'));
  const mdatHead = big ? Buffer.concat([u32(1), Buffer.from('mdat'), u32(Math.floor((dataBytes + 16) / 2 ** 32)), u32((dataBytes + 16) % 2 ** 32)]) : Buffer.concat([u32(dataBytes + 8), Buffer.from('mdat')]);
  // moov's size does not depend on the offset it carries, so measure it once.
  const offset = ftyp.length + moov(0).length + mdatHead.length;
  return Buffer.concat([ftyp, moov(offset), mdatHead, ...frames.map(f => f.data)]);
}

// ------------------------------------------------------------------ WebM
// EBML: an element is its ID bytes, its size as a variable-length integer,
// then its data.
const vint = n => {
  for (let len = 1; len <= 8; len++) if (n < 2 ** (7 * len) - 1) {
    const b = Buffer.alloc(len); let v = n;
    for (let i = len - 1; i >= 0; i--) { b[i] = v % 256; v = Math.floor(v / 256); }
    b[0] |= 1 << (8 - len); return b;
  }
  throw Error('vint too large');
};
const el = (id, ...data) => { const body = Buffer.concat(data.flat()); return Buffer.concat([Buffer.from(id), vint(body.length), body]); };
const uint = n => { if (n === 0) return Buffer.from([0]); const out = []; let v = n; while (v > 0) { out.unshift(v % 256); v = Math.floor(v / 256); } return Buffer.from(out); };
const float64 = n => { const b = Buffer.alloc(8); b.writeDoubleBE(n); return b; };
const ID = {EBML: [0x1a, 0x45, 0xdf, 0xa3], EBMLVersion: [0x42, 0x86], EBMLReadVersion: [0x42, 0xf7], EBMLMaxIDLength: [0x42, 0xf2], EBMLMaxSizeLength: [0x42, 0xf3],
  DocType: [0x42, 0x82], DocTypeVersion: [0x42, 0x87], DocTypeReadVersion: [0x42, 0x85], Segment: [0x18, 0x53, 0x80, 0x67], SeekHead: [0x11, 0x4d, 0x9b, 0x74],
  Seek: [0x4d, 0xbb], SeekID: [0x53, 0xab], SeekPosition: [0x53, 0xac], Info: [0x15, 0x49, 0xa9, 0x66], TimecodeScale: [0x2a, 0xd7, 0xb1], Duration: [0x44, 0x89],
  MuxingApp: [0x4d, 0x80], WritingApp: [0x57, 0x41], Tracks: [0x16, 0x54, 0xae, 0x6b], TrackEntry: [0xae], TrackNumber: [0xd7], TrackUID: [0x73, 0xc5],
  TrackType: [0x83], FlagLacing: [0x9c], CodecID: [0x86], DefaultDuration: [0x23, 0xe3, 0x83], Video: [0xe0], PixelWidth: [0xb0], PixelHeight: [0xba],
  Cluster: [0x1f, 0x43, 0xb6, 0x75], Timecode: [0xe7], SimpleBlock: [0xa3], Cues: [0x1c, 0x53, 0xbb, 0x6b], CuePoint: [0xbb], CueTime: [0xb3],
  CueTrackPositions: [0xb7], CueTrack: [0xf7], CueClusterPosition: [0xf1]};

export function writeWebm({width, height, fps, frames, codec = 'V_VP9'}) {
  if (!frames?.length) throw Error('writeWebm: no frames');
  if (!frames[0].key) throw Error('writeWebm: the first frame must be a key frame');
  const frameMs = 1000 / fps;
  const header = el(ID.EBML, el(ID.EBMLVersion, uint(1)), el(ID.EBMLReadVersion, uint(1)), el(ID.EBMLMaxIDLength, uint(4)), el(ID.EBMLMaxSizeLength, uint(8)),
    el(ID.DocType, Buffer.from('webm')), el(ID.DocTypeVersion, uint(4)), el(ID.DocTypeReadVersion, uint(2)));
  const info = el(ID.Info, el(ID.TimecodeScale, uint(1e6)), el(ID.Duration, float64(frames.length * frameMs)),
    el(ID.MuxingApp, Buffer.from('Fairway capture')), el(ID.WritingApp, Buffer.from('Fairway capture')));
  const tracks = el(ID.Tracks, el(ID.TrackEntry, el(ID.TrackNumber, uint(1)), el(ID.TrackUID, uint(1)), el(ID.TrackType, uint(1)), el(ID.FlagLacing, uint(0)),
    el(ID.CodecID, Buffer.from(codec)), el(ID.DefaultDuration, uint(Math.round(1e9 / fps))), el(ID.Video, el(ID.PixelWidth, uint(width)), el(ID.PixelHeight, uint(height)))));
  // A cluster per key frame (the encoder is asked for one every two seconds),
  // each frame a SimpleBlock timed against its cluster's start.
  const clusters = []; let cur = null;
  frames.forEach((f, i) => {
    const t = Math.round(i * frameMs);
    if (f.key || !cur || t - cur.t > 30000) { cur = {t, blocks: []}; clusters.push(cur); }
    const rel = Buffer.alloc(2); rel.writeInt16BE(t - cur.t);
    cur.blocks.push(el(ID.SimpleBlock, Buffer.from([0x81]), rel, Buffer.from([f.key ? 0x80 : 0]), f.data));
  });
  const clusterEls = clusters.map(c => el(ID.Cluster, el(ID.Timecode, uint(c.t)), ...c.blocks));
  // Positions are counted from the start of the Segment's data. The SeekHead
  // is written with fixed-width positions so its size is known in advance.
  const pos8 = n => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(n)); return b; };
  const seekHead = (pInfo, pTracks, pCues) => el(ID.SeekHead,
    el(ID.Seek, el(ID.SeekID, Buffer.from(ID.Info)), el(ID.SeekPosition, pos8(pInfo))),
    el(ID.Seek, el(ID.SeekID, Buffer.from(ID.Tracks)), el(ID.SeekPosition, pos8(pTracks))),
    el(ID.Seek, el(ID.SeekID, Buffer.from(ID.Cues)), el(ID.SeekPosition, pos8(pCues))));
  const sh = seekHead(0, 0, 0).length, pInfo = sh, pTracks = pInfo + info.length;
  let p = pTracks + tracks.length; const clusterPos = clusterEls.map(c => { const at = p; p += c.length; return at; });
  const pCues = p;
  const cues = el(ID.Cues, ...clusters.map((c, i) => el(ID.CuePoint, el(ID.CueTime, uint(c.t)), el(ID.CueTrackPositions, el(ID.CueTrack, uint(1)), el(ID.CueClusterPosition, uint(clusterPos[i]))))));
  const body = Buffer.concat([seekHead(pInfo, pTracks, pCues), info, tracks, ...clusterEls, cues]);
  return Buffer.concat([header, Buffer.from(ID.Segment), vint(body.length), body]);
}

// ------------------------------------------------------------ READING BACK
// (18 December 2026, the 0.9.29 website retake.) There is no ffprobe on this
// machine, so a file's size, frame rate and frame count are proved by reading
// the file itself: the container's own fields, every frame counted, and for
// VP9 the size written in the first key frame's own header (the bitstream,
// not the container). `readMp4` also hands back each frame's bytes, so
// gifs.mjs can decode a master with WebCodecs. Reads what writeMp4 and
// writeWebm write; a general file may use boxes or elements they do not.

const boxesIn = (buf, start, end) => {
  const out = [];
  for (let p = start; p + 8 <= end;) {
    let size = buf.readUInt32BE(p), head = 8;
    const type = buf.toString('latin1', p + 4, p + 8);
    if (size === 1) { size = Number(buf.readBigUInt64BE(p + 8)); head = 16; } else if (size === 0) size = end - p;
    out.push({type, start: p, data: p + head, end: p + size});
    p += size;
  }
  return out;
};
const child = (buf, b, ...path) => { let cur = b; for (const t of path) { cur = boxesIn(buf, cur.data, cur.end).find(x => x.type === t); if (!cur) return null; } return cur; };

export function readMp4(buf) {
  const top = boxesIn(buf, 0, buf.length), moov = top.find(b => b.type === 'moov');
  if (!moov) throw Error('readMp4: no moov box');
  const trak = child(buf, moov, 'trak'), tkhd = child(buf, trak, 'tkhd'), mdhd = child(buf, trak, 'mdia', 'mdhd');
  const stbl = child(buf, trak, 'mdia', 'minf', 'stbl');
  // tkhd version 0: width and height are the last two 16.16 numbers.
  const width = buf.readUInt32BE(tkhd.end - 8) / 65536, height = buf.readUInt32BE(tkhd.end - 4) / 65536;
  const timescale = buf.readUInt32BE(mdhd.data + 12), duration = buf.readUInt32BE(mdhd.data + 16);
  const stts = child(buf, stbl, 'stts'), sttsN = buf.readUInt32BE(stts.data + 4);
  const deltas = []; for (let i = 0; i < sttsN; i++) deltas.push({count: buf.readUInt32BE(stts.data + 8 + i * 8), delta: buf.readUInt32BE(stts.data + 12 + i * 8)});
  const stsz = child(buf, stbl, 'stsz'), n = buf.readUInt32BE(stsz.data + 8), fixed = buf.readUInt32BE(stsz.data + 4);
  const sizes = []; for (let i = 0; i < n; i++) sizes.push(fixed || buf.readUInt32BE(stsz.data + 12 + i * 4));
  const stss = child(buf, stbl, 'stss'), keys = new Set();
  if (stss) for (let i = 0, k = buf.readUInt32BE(stss.data + 4); i < k; i++) keys.add(buf.readUInt32BE(stss.data + 8 + i * 4) - 1);
  const stco = child(buf, stbl, 'stco'), co64 = child(buf, stbl, 'co64');
  // writeMp4 puts every frame in one chunk, so the frames follow each other.
  let off = stco ? buf.readUInt32BE(stco.data + 8) : Number(buf.readBigUInt64BE(co64.data + 8));
  if (stco && buf.readUInt32BE(stco.data + 4) !== 1 || co64 && buf.readUInt32BE(co64.data + 4) !== 1) throw Error('readMp4: more than one chunk (not a writeMp4 file)');
  const samples = sizes.map((size, i) => { const s = {offset: off, size, key: stss ? keys.has(i) : true}; off += size; return s; });
  const avc1 = child(buf, stbl, 'stsd');
  // stsd: version/flags, count, then the avc1 entry; its avcC child after 78 bytes of fields.
  const entry = boxesIn(buf, avc1.data + 8, avc1.end)[0], avcC = boxesIn(buf, entry.data + 78, entry.end).find(b => b.type === 'avcC');
  const codec = avcC ? `avc1.${[1, 2, 3].map(i => buf[avcC.data + i].toString(16).padStart(2, '0')).join('')}` : entry.type;
  const fps = deltas.length === 1 ? timescale / deltas[0].delta : n / (duration / timescale);
  return {container: 'mp4', codec, width, height, frames: n, fps, seconds: duration / timescale, keyFrames: stss ? keys.size : n,
    avcC: avcC ? buf.subarray(avcC.data, avcC.end) : null, samples};
}

// The EBML reader: an element's ID (kept as hex), its size and where its data is.
const readVint = (buf, p, keepMarker) => {
  const first = buf[p]; let len = 1; while (len <= 8 && !(first & (0x80 >> (len - 1)))) len++;
  let v = keepMarker ? first : first & (0xff >> len);
  for (let i = 1; i < len; i++) v = v * 256 + buf[p + i];
  return {v, len};
};
const elementsIn = (buf, start, end) => {
  const out = [];
  for (let p = start; p < end;) {
    const id = readVint(buf, p, true), size = readVint(buf, p + id.len, false), data = p + id.len + size.len;
    out.push({id: id.v.toString(16), data, end: data + size.v});
    p = data + size.v;
  }
  return out;
};
const uintOf = (buf, e) => { let v = 0; for (let i = e.data; i < e.end; i++) v = v * 256 + buf[i]; return v; };
// A VP9 key frame's uncompressed header: its own width and height.
function vp9Size(f) {
  let bit = 0; const read = n => { let v = 0; for (let i = 0; i < n; i++) { v = v * 2 + ((f[bit >> 3] >> (7 - (bit & 7))) & 1); bit++; } return v; };
  if (read(2) !== 2) return null;
  const profile = read(1) | (read(1) << 1); if (profile === 3) read(1);
  if (read(1)) return null;                    // show_existing_frame
  if (read(1) !== 0) return null;              // not a key frame
  read(1); read(1);                            // show_frame, error_resilient_mode
  if (read(8) !== 0x49 || read(8) !== 0x83 || read(8) !== 0x42) return null;
  if (profile >= 2) read(1);                   // ten or twelve bits
  const space = read(3);
  if (space !== 7) { read(1); if (profile === 1 || profile === 3) read(3); } else if (profile === 1 || profile === 3) read(1);
  return {width: read(16) + 1, height: read(16) + 1, profile};
}

export function readWebm(buf) {
  const top = elementsIn(buf, 0, buf.length), seg = top.find(e => e.id === '18538067');
  if (!seg) throw Error('readWebm: no Segment');
  const inSeg = elementsIn(buf, seg.data, seg.end);
  const info = inSeg.find(e => e.id === '1549a966'), tracks = inSeg.find(e => e.id === '1654ae6b');
  const infoEls = elementsIn(buf, info.data, info.end), scale = uintOf(buf, infoEls.find(e => e.id === '2ad7b1'));
  const durEl = infoEls.find(e => e.id === '4489'), durationMs = durEl ? (durEl.end - durEl.data === 8 ? buf.readDoubleBE(durEl.data) : buf.readFloatBE(durEl.data)) * scale / 1e6 : null;
  const entry = elementsIn(buf, tracks.data, tracks.end)[0], te = elementsIn(buf, entry.data, entry.end);
  const codec = buf.toString('latin1', te.find(e => e.id === '86').data, te.find(e => e.id === '86').end);
  const dd = te.find(e => e.id === '23e383'), video = elementsIn(buf, te.find(e => e.id === 'e0').data, te.find(e => e.id === 'e0').end);
  const width = uintOf(buf, video.find(e => e.id === 'b0')), height = uintOf(buf, video.find(e => e.id === 'ba'));
  let frames = 0, keyFrames = 0, bitstream = null;
  const samples = [];
  for (const c of inSeg.filter(e => e.id === '1f43b675')) for (const b of elementsIn(buf, c.data, c.end)) {
    if (b.id !== 'a3') continue;
    frames++;
    // SimpleBlock: track number (a vint), 2 bytes of time, 1 byte of flags.
    const t = readVint(buf, b.data, false), flags = buf[b.data + t.len + 2];
    if (flags & 0x80) keyFrames++;
    samples.push({offset: b.data + t.len + 3, size: b.end - (b.data + t.len + 3), key: !!(flags & 0x80)});
    if (!bitstream && codec === 'V_VP9') bitstream = vp9Size(buf.subarray(b.data + t.len + 3, b.end));
  }
  const fps = dd ? +(1e9 / uintOf(buf, dd)).toFixed(3) : null;
  return {container: 'webm', codec, width, height, frames, fps, seconds: durationMs != null ? durationMs / 1000 : frames / fps, keyFrames, bitstream, samples};
}

// One line of proof for a file, from the file alone.
export function probe(buf) {
  const isMp4 = buf.toString('latin1', 4, 8) === 'ftyp';
  const r = isMp4 ? readMp4(buf) : readWebm(buf);
  const {samples, avcC, ...rest} = r;
  return {...rest, mb: +(buf.length / 1048576).toFixed(2), mbitPerSecond: +(buf.length * 8 / 1e6 / r.seconds).toFixed(2)};
}
