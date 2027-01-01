/* Cheez ki photo chhoti kar ke (taake phone aur internet par halki rahe). Saari apps ka ek hi code (Irum, 1 Jan 2027).
   QshPhoto.small(file, { side, max }) -> Promise('data:image/jpeg;base64,...')  side = lambai/chaurai ki hadd (pixel), max = harfon ki hadd.
   Photo na khule to error deta hai. */
window.QshPhoto = { small: async function (file, o) {
  o = o || {}; var side = o.side || 360, max = o.max || 24000, u = URL.createObjectURL(file);
  try {
    var im = await new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('photo')); }; i.src = u; });
    for (var k = 0, out = ''; k < 7; k++) {
      var z = Math.min(1, side / Math.max(im.width, im.height)), c = document.createElement('canvas'), x; c.width = Math.max(1, Math.round(im.width * z)); c.height = Math.max(1, Math.round(im.height * z));
      x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      out = c.toDataURL('image/jpeg', k < 2 ? .78 - k * .14 : .6); if (out.length <= max) return out; if (k) side *= .8;
    }
    return out;
  } finally { URL.revokeObjectURL(u); }
} };
