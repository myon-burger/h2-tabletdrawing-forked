const { onRequest } = require("firebase-functions/v2/https");
const QRCode = require("qrcode");
const { Storage } = require("@google-cloud/storage");
const cors = require("cors")({ origin: true });

const storage = new Storage();

exports.generateQr = onRequest(
  {
    region: "us-west1",
    cors: true,
  },
  async (req, res) => {
    // API Key 검증
    const apiKey = req.headers["x-api-key"];
    const MY_API_KEY = "hh22ccttllaabb";

    if (apiKey !== MY_API_KEY) {
      res.status(403).send("Forbidden");
      return;
    }

    // OPTIONS preflight 요청 처리
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    const bucketName = "ai-art-h2.firebasestorage.app";
    const filePath = "generated/latest_island.png";

    try {
      const file = storage.bucket(bucketName).file(filePath);
      const [url] = await file.getSignedUrl({
        action: "read",
        expires: Date.now() + 60 * 60 * 1000,
        responseDisposition: "attachment; filename=yeosu_island.png",
      });

      const qrImage = await QRCode.toDataURL(url, { width: 512 });
      const base64 = qrImage.split(",")[1];

      res.set("Content-Type", "image/png");
      res.set("Content-Disposition", "attachment; filename=qr.png");
      res.send(Buffer.from(base64, "base64"));
    } catch (e) {
      res.status(500).send({
        message: "QR 생성 실패",
        error: e && e.message ? e.message : e,
      });
    }
  }
);
