(() => {
  const style = document.createElement('style');
  style.textContent = `
    #poongsaan-gallery-open{position:fixed;right:22px;bottom:22px;z-index:9998;border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:13px 19px;background:linear-gradient(135deg,#243a55,#b17b83);color:#fff;font:700 14px/1.2 system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 10px 32px #1118;cursor:pointer}
    #poongsaan-gallery{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(8,13,23,.88);backdrop-filter:blur(10px)}
    #poongsaan-gallery[aria-hidden="false"]{display:flex}
    #poongsaan-gallery .gallery-panel{position:relative;width:min(960px,96vw);max-height:92vh;overflow:auto;padding:22px;border:1px solid #ffffff30;border-radius:22px;background:#f7f4ef;color:#243144;box-shadow:0 28px 90px #0008}
    #poongsaan-gallery h2{margin:0 48px 6px 0;font:700 clamp(22px,4vw,32px)/1.25 Georgia,serif}
    #poongsaan-gallery p{margin:0 0 16px;color:#647184;font:14px/1.6 system-ui,sans-serif}
    #poongsaan-gallery img{display:block;width:100%;height:auto;max-height:72vh;object-fit:contain;object-position:top;border-radius:12px;background:#e8e4df}
    #poongsaan-gallery .gallery-close{position:absolute;top:14px;right:14px;width:40px;height:40px;border:0;border-radius:50%;background:#243144;color:#fff;font-size:23px;cursor:pointer}
    #poongsaan-gallery .gallery-status{margin-top:10px;font:12px/1.5 system-ui,sans-serif;color:#647184}
    @media(max-width:600px){#poongsaan-gallery{padding:10px}#poongsaan-gallery .gallery-panel{padding:15px}#poongsaan-gallery-open{right:12px;bottom:12px;padding:12px 15px}}
  `;
  document.head.append(style);

  const open = document.createElement('button');
  open.id = 'poongsaan-gallery-open';
  open.type = 'button';
  open.textContent = '▧ 추억 앨범';
  open.setAttribute('aria-haspopup', 'dialog');

  const layer = document.createElement('div');
  layer.id = 'poongsaan-gallery';
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-modal', 'true');
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <section class="gallery-panel">
      <button class="gallery-close" type="button" aria-label="앨범 닫기">×</button>
      <h2>풍산 라이프 · 추억 앨범</h2>
      <p>지금까지 제작한 학교 배경, 인물, 타이틀, 게임 화면 시안 등 이미지 23종을 모았어.</p>
      <img alt="풍산 라이프에서 제작한 이미지 23종 모음" loading="lazy">
      <div class="gallery-status" aria-live="polite">앨범 이미지를 불러오는 중...</div>
    </section>`;

  const close = () => layer.setAttribute('aria-hidden', 'true');
  open.addEventListener('click', () => layer.setAttribute('aria-hidden', 'false'));
  layer.querySelector('.gallery-close').addEventListener('click', close);
  layer.addEventListener('click', event => { if (event.target === layer) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  document.body.append(open, layer);

  const locations = Array.from({ length: 15 }, (_, i) =>
    'assets/gallery/gallery-' + String(i + 1).padStart(2, '0') + '.b64txt'
  );
  Promise.all(locations.map(async path => {
    const response = await fetch(new URL(path, document.baseURI), { cache: 'no-store' });
    if (!response.ok) throw new Error(path + ' 로딩 실패 (HTTP ' + response.status + ')');
    return response.text();
  })).then(parts => {
    const base64 = parts.join('').replace(/\s/g, '');
    if (!base64 || base64.length % 4 !== 0) throw new Error('앨범 이미지 데이터가 올바르지 않아.');
    layer.querySelector('img').src = 'data:image/webp;base64,' + base64;
    layer.querySelector('.gallery-status').textContent = '제작한 이미지 23종을 한눈에 모았어.';
  }).catch(error => {
    console.error('POONGSAAN gallery error:', error);
    layer.querySelector('.gallery-status').textContent = '앨범을 불러오지 못했어. 새로고침해 줘.';
  });
})();