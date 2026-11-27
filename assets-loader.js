(() => {
  const app = document.getElementById("app");
  const files = [
    "runtime/chunk-01.txt",
    "runtime/chunk-02.txt",
    "runtime/chunk-03.txt",
    "runtime/chunk-04.txt",
    "runtime/chunk-05.txt",
    "runtime/chunk-06.txt",
    "runtime/chunk-07.txt",
    "runtime/chunk-08.txt",
    "runtime/chunk-09.txt"
  ];

  async function start() {
    try {
      const parts = await Promise.all(files.map(async (file) => {
        const response = await fetch(new URL(file, document.baseURI));
        if (!response.ok) throw new Error(file + " 로딩 실패: HTTP " + response.status);
        return response.text();
      }));
      const source = parts.join("");
      const runtimeUrl = URL.createObjectURL(
        new Blob([source], { type: "text/javascript;charset=utf-8" })
      );
      await import(runtimeUrl);
    } catch (error) {
      console.error("POONGSAAN LIFE runtime error:", error);
      if (app) {
        app.innerHTML = `
          <main style="max-width:720px;margin:10vh auto;padding:28px;border-radius:18px;background:#fff;color:#202636;font-family:system-ui">
            <h1>풍산 라이프를 불러오지 못했어.</h1>
            <p>잠시 후 새로고침하거나 배포 상태를 확인해 줘.</p>
            <pre style="white-space:pre-wrap;color:#9b3150">${String(error?.message || error)}</pre>
          </main>`;
      }
    }
  }
  start();
})();