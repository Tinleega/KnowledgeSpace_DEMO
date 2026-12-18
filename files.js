// Local demo files only. Attachments preserve the original bytes. Display images
// are resized and flattened to one frame. The caller handles localStorage quotas.
(() => {
  const MiB = 1024 * 1024;
  const images = new Map([
    ['png', 'image/png'], ['jpeg', 'image/jpeg'], ['jpg', 'image/jpeg'],
    ['webp', 'image/webp'], ['gif', 'image/gif'],
  ]);
  const office = new Map([
    ['doc', 'application/msword'],
    ['ppt', 'application/vnd.ms-powerpoint'],
    ['xls', 'application/vnd.ms-excel'],
    ['docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    ['pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
    ['xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    ['odt', 'application/vnd.oasis.opendocument.text'],
    ['ods', 'application/vnd.oasis.opendocument.spreadsheet'],
    ['odp', 'application/vnd.oasis.opendocument.presentation'],
  ]);
  const textTypes = new Set((
    'txt md markdown csv tsv tex log json yaml yml xml html htm css scss sql ' +
    'java kt kts scala js mjs jsx ts tsx py ipynb c h cpp hpp cc cs go rs rb php swift dart r m lua'
  ).split(' '));
  const types = new Map([...images, ...office, ['pdf', 'application/pdf']]);
  // Never render source files as active HTML or JavaScript.
  for (const extension of textTypes) types.set(extension, 'text/plain');
  const extension = name => name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  const urls = new Set();

  // A lightweight format check for common mistakes, not malware scanning.
  function matches(bytes, mime) {
    const header = String.fromCharCode(...bytes.subarray(0, 12));
    switch (mime) {
      case 'image/png': return header.startsWith('\x89PNG\r\n\x1a\n');
      case 'image/jpeg': return header.startsWith('\xff\xd8\xff');
      case 'image/gif': return /^GIF8[79]a/.test(header);
      case 'image/webp': return header.startsWith('RIFF') && header.slice(8) === 'WEBP';
      case 'application/pdf': return header.startsWith('%PDF-');
      case 'text/plain':
        if (bytes.includes(0) || header.startsWith('MZ') || header.startsWith('\x7fELF')) return false;
        try {
          new TextDecoder('utf-8', { fatal: true }).decode(bytes);
          return true;
        } catch {
          return false;
        }
      default: return header.startsWith('PK\x03\x04') || header.startsWith('\xd0\xcf\x11\xe0');
    }
  }

  function dataUrl(bytes, mime) {
    // Chunk the conversion to stay below the browser's argument limit.
    let binary = '';
    for (let i = 0; i < bytes.length; i += 16384) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
    }
    return `data:${mime};base64,${btoa(binary)}`;
  }

  async function read(files) {
    const list = Array.from(files || []);
    if (list.reduce((total, file) => total + file.size, 0) > MiB) {
      throw new Error('ขนาดไฟล์แนบรวมต้องไม่เกิน 1 MB');
    }
    return Promise.all(list.map(async file => {
      const { name, size } = file;
      const mime = types.get(extension(name));
      if (!mime) throw new Error('รองรับเฉพาะ PDF เอกสาร Office รูปภาพ ไฟล์ข้อความ และซอร์สโค้ด');
      if (!size) throw new Error('ไฟล์แนบว่างเปล่า กรุณาเลือกไฟล์อื่น');
      const bytes = new Uint8Array(await file.arrayBuffer().catch(() => {
        throw new Error('อ่านไฟล์แนบไม่ได้ กรุณาเลือกไฟล์อีกครั้ง');
      }));
      if (!matches(bytes, mime)) throw new Error('รูปแบบไฟล์ไม่ตรงกับนามสกุล หรือไฟล์ข้อความไม่ได้เข้ารหัสแบบ UTF-8');
      return { name, size, data: dataUrl(bytes, mime), mime };
    }));
  }

  async function readImage(file) {
    const mime = file && images.get(extension(file.name));
    if (!mime) throw new Error('กรุณาเลือกรูป PNG, JPG, WebP หรือ GIF');
    if (file.size > 12 * MiB) throw new Error('รูปต้นฉบับต้องมีขนาดไม่เกิน 12 MB');
    let bitmap;
    try {
      if (!matches(new Uint8Array(await file.slice(0, 12).arrayBuffer()), mime)) throw new Error();
      bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      let scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
      // Try lower quality and smaller dimensions only if needed. Browsers without
      // a WebP encoder fall back to PNG, whose actual MIME type is used below.
      for (let attempt = 0; attempt < 8; attempt++) {
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', attempt ? 0.8 : 0.91));
        if (!blob) throw new Error();
        if (blob.size <= 350 * 1024) return dataUrl(new Uint8Array(await blob.arrayBuffer()), blob.type);
        scale *= 0.75;
      }
    } catch {
      throw new Error('เปิดรูปไม่ได้ กรุณาตรวจสอบไฟล์แล้วเลือกรูปอีกครั้ง');
    } finally {
      bitmap?.close();
    }
    throw new Error('ย่อรูปให้เล็กพอสำหรับบันทึกไม่ได้ กรุณาเลือกรูปที่เล็กลง');
  }

  const escape = value => value.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  function preview({ name, data, mime }) {
    const unavailable = '<p class="file-preview-message">ไฟล์ชนิดนี้ยังเปิดดูตัวอย่างในเบราว์เซอร์ไม่ได้</p>';
    if (!mime || typeof name !== 'string' || typeof data !== 'string' ||
        types.get(extension(name)) !== mime) return unavailable;
    const prefix = `data:${mime};base64,`;
    if (!data.startsWith(prefix)) return unavailable;
    const encoded = data.slice(prefix.length);
    if (!encoded || encoded.length > Math.ceil(MiB / 3) * 4 || /[^a-zA-Z0-9+/=]/.test(encoded)) return unavailable;
    if (mime.startsWith('image/')) {
      return `<img class="file-preview image-preview" style="max-width:100%;max-height:60vh;object-fit:contain" src="${data}" alt="${escape(name)}">`;
    }
    if (mime !== 'text/plain' && mime !== 'application/pdf') return unavailable;
    try {
      const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
      if (!matches(bytes, mime)) return unavailable;
      if (mime === 'text/plain') {
        const text = new TextDecoder().decode(bytes);
        const more = text.length > 40000 ? '<p class="file-preview-message">แสดงเฉพาะ 40,000 ตัวอักษรแรก</p>' : '';
        return `<pre class="file-preview text-preview" style="max-height:56vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere">${escape(text.slice(0, 40000))}</pre>${more}`;
      }
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      urls.add(url);
      return `<object class="file-preview pdf-preview" style="width:100%;height:58vh" type="application/pdf" data="${url}" aria-label="${escape(name)}">${unavailable}</object>`;
    } catch {
      return unavailable;
    }
  }

  // Call after dismissing the preview dialog.
  function cleanup() {
    for (const url of urls) URL.revokeObjectURL(url);
    urls.clear();
  }

  window.KSFiles = { readImage, read, preview, cleanup };
})();
