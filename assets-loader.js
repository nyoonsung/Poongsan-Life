(() => {
  const app = document.getElementById("app");
  const gamePaths = Array.from({ length: 17 }, (_, index) =>
    "runtime/game-b64-" + String(index + 1).padStart(2, "0") + ".txt"
  );
  const cssPaths = Array.from({ length: 3 }, (_, index) =>
    "runtime/styles-b64-" + String(index + 1).padStart(2, "0") + ".txt"
  );

  async function readText(path) {
    const response = await fetch(new URL(path, document.baseURI), { cache: "no-store" });
    if (!response.ok) throw new Error(path + " 로딩 실패: HTTP " + response.status);
    return response.text();
  }

  function decodeBase64(parts, label) {
    const encoded = parts.join("").replace(/\s/g, "");
    if (!encoded || encoded.length % 4 !== 0) {
      throw new Error(label + " 데이터가 완전히 전달되지 않았어. 새로고침해 줘.");
    }
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  async function decompressGzip(bytes, label) {
    if (!("DecompressionStream" in window)) {
      throw new Error("이 브라우저는 gzip 압축 해제를 지원하지 않아. 최신 Chrome이나 Edge를 사용해 줘.");
    }
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return await new Response(stream).text();
    } catch (error) {
      throw new Error(label + " 압축 해제 실패: " + String(error && error.message || error));
    }
  }

  async function load() {
    try {
      const [gameParts, cssParts] = await Promise.all([
        Promise.all(gamePaths.map(readText)),
        Promise.all(cssPaths.map(readText))
      ]);
      const [gameCode, styles] = await Promise.all([
        decompressGzip(decodeBase64(gameParts, "게임"), "게임"),
        decompressGzip(decodeBase64(cssParts, "스타일"), "스타일")
      ]);

      const style = document.createElement("style");
      style.textContent = styles;
      document.head.append(style);

      const runtimeUrl = URL.createObjectURL(
        new Blob([gameCode], { type: "text/javascript;charset=utf-8" })
      );
      try {
        await import(runtimeUrl);
      } finally {
        URL.revokeObjectURL(runtimeUrl);
      }
    } catch (error) {
      console.error("POONGSAAN LIFE runtime error:", error);
      if (app) {
        app.replaceChildren();
        const panel = document.createElement("main");
        panel.style.cssText = "max-width:720px;margin:10vh auto;padding:28px;border-radius:18px;background:#fff;color:#202636;font-family:system-ui";
        const heading = document.createElement("h1");
        heading.textContent = "게임을 불러오지 못했어.";
        const message = document.createElement("p");
        message.textContent = "브라우저를 새로고침하고 다시 시도해 줘.";
        const details = document.createElement("pre");
        details.style.whiteSpace = "pre-wrap";
        details.style.color = "#9b3150";
        details.textContent = String(error && error.message || error);
        panel.append(heading, message, details);
        app.append(panel);
      }
    }
  }

  load();
})();