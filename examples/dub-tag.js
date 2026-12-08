'use strict';
var strings = require('../lib/utils/string.js');
var MP4 = require('../lib/mp4/mp4-generator.js');
var inspect = require('../lib/tools/mp4-inspector.js').inspect;

function mustPack(code, ok) {
  var packed = strings.packLanguage(code);
  if (ok && !packed) throw new Error('missing ' + code);
  if (!ok && packed) throw new Error('extra ' + code);
}
mustPack('eng', true);
mustPack('ENG', true);
mustPack('zho', true);
mustPack('en', false);
mustPack('', false);
mustPack('engl', false);

function walk(boxes, out) {
  var i; out = out || [];
  for (i = 0; i < boxes.length; i++) {
    out.push(boxes[i]);
    if (boxes[i].boxes) walk(boxes[i].boxes, out);
  }
  return out;
}
function video() {
  return { id: 1, type: 'video', width: 320, height: 180, sps: [new Uint8Array([1])], pps: [new Uint8Array([2])] };
}
function audio(lang) {
  var t = {
    id: 2, type: 'audio', samplerate: 48000, channelcount: 2, samplesize: 16,
    audioobjecttype: 2, samplingfrequencyindex: 3
  };
  if (lang !== undefined) t.language = lang;
  return t;
}
function langs(tracks) {
  var moov = inspect(MP4.initSegment(tracks)).filter(function(b){return b.type==='moov';})[0];
  var traks = moov.boxes.filter(function(b){return b.type==='trak';});
  return traks.map(function(trak){
    return walk(trak.boxes).filter(function(b){return b.type==='mdhd';})[0].language;
  });
}
function row(name, tracks) {
  var ls = langs(tracks);
  process.stdout.write([name, ls[0] || '', ls[1] || ''].join('\t') + '\n');
}
row('picture', [video()]);
row('english', [video(), audio('eng')]);
row('chinese', [video(), audio('zho')]);
row('japanese', [video(), audio('jpn')]);
row('blank', [video(), audio('')]);
row('short', [video(), audio('en')]);
row('shout', [video(), audio('ENG')]);
row('mixed', [video(), audio('spa')]);
