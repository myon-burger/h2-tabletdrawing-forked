const {onDocumentDeleted} = require("firebase-functions/v2/firestore");
const {onObjectDeleted} = require("firebase-functions/v2/storage");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore} = require("firebase-admin/firestore");
const {getStorage} = require("firebase-admin/storage");

initializeApp();

// "your-database-id" 부분을 실제 데이터베이스 ID로 변경하세요.
const db = getFirestore("ai-art-h2");

exports.deleteStorageOnFirestoreDelete = onDocumentDeleted(
    {
      database: "ai-art-h2",
      document: "drawings/{docId}",
      region: "us-west1",
    },
    async (event) => {
      const deletedValue = event.data.data();
      const fileName = deletedValue.fileName;

      if (!fileName) {
        console.log("No fileName field found in the deleted document.");
        return null;
      }

      const filePath = `drawings/${fileName}`;
      const bucket = getStorage().bucket();
      const file = bucket.file(filePath);

      try {
        await file.delete();
        console.log(`Successfully deleted Storage file: ${filePath}`);
      } catch (error) {
        console.error(`Error deleting Storage file ${filePath}:`, error);
      }
    },
);
// ---
exports.deleteFirestoreOnStorageDelete = onObjectDeleted(
    {
    // us-west1 리전을 명시적으로 추가하여,
    // onDocumentDeleted 함수와 동일한 리전에서 실행되도록 합니다.
      region: "us-west1",
    },
    async (event) => {
      const filePath = event.data.name;
      if (!filePath) {
        return null;
      }

      const fileName = filePath.split("/").pop();
      if (!fileName) {
        return null;
      }

      const docRef = db.collection("drawings").doc(fileName);

      try {
        await docRef.delete();
        console.log(
            `Successfully deleted Firestore document with ID: ${fileName}`,
        );
      } catch (error) {
        console.error(
            `Error deleting Firestore document for file ${fileName}:`,
            error,
        );
      }
    },
);
