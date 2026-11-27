(() => {
  const app = document.getElementById("app");
  const paths = Array.from({ length: 15 }, (_, index) =>
    "runtime/game-b64-" + String(index + 1).padStart(2, "0") + ".txt"
  );

  async function readText(path) {
    const response = await fetch(new URL(path, document.baseURI), { cache: "no-store" });
    if (!response.ok) throw new Error(path + " 로딩 실패: HTTP " + response.status);
    return response.text();
  }

  async function decompressGzip(bytes) {
    if (!("DecompressionStream" in window)) {
      throw new Error("이 브라우저는 gzip 압축 해제를 지원하지 않아.");
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).text();
  }

  async function load() {
    try {
      const [parts, cssResponse] = await Promise.all([
        Promise.all(paths.map(readText)),
        fetch(new URL("runtime/styles.css.gz", document.baseURI), { cache: "no-store" })
      ]);
      if (!cssResponse.ok) throw new Error("runtime/styles.css.gz 로딩 실패: HTTP " + cssResponse.status);

      const encoded = parts.join("").replace(/\s/g, "");
      if (!encoded || encoded.length % 4 !== 0) {
        throw new Error("게임 데이터가 완전히 전달되지 않았어. 잠시 후 다시 새로고침해 줘.");
      }

      const binary = atob(encoded);
      const gameBytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) gameBytes[i] = binary.charCodeAt(i);

      const [gameCode, styles] = await Promise.all([
        decompressGzip(gameBytes),
        decompressGzip(await cssResponse.arrayBuffer())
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