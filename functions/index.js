const { onRequest } = require("firebase-functions/v2/https");
const QRCodeSVG = require("qrcode-svg"); // 변경: qrcode-svg 사용
const { Storage } = require("@google-cloud/storage");

const storage = new Storage();
const API_KEY = "hh22ccttllaabb";
const BUCKET = "ai-art-h2.firebasestorage.app";
const FILE = "generated/latest_island.png";

exports.generateQr = onRequest(
  { region: "us-west1", cors: true },
  async (req, res) => {
    if (req.headers["x-api-key"] !== API_KEY)
      return res.status(403).send("Forbidden");
    if (req.method === "OPTIONS") return res.status(204).send("");

    try {
      const [url] = await storage
        .bucket(BUCKET)
        .file(FILE)
        .getSignedUrl({
          action: "read",
          expires: Date.now() + 10 * 60 * 1000,
        });

      // SVG QR 코드 생성
      const qr = new QRCodeSVG({
        content: url,
        width: 512,
        height: 512,
      });
      const svgString = qr.svg();

      res.set("Content-Type", "image/svg+xml");
      res.set("Content-Disposition", "attachment; filename=qr.svg");
      res.send(svgString);
    } catch (e) {
      res.status(500).send({ message: "QR 생성 실패", error: e.message || e });
    }
  }
);
