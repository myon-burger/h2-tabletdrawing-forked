import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

// Firestore에서 서버 호스트와 포트만 가져오기
export async function getServerConfig() {
  const docRef = doc(db, "config", "tablet_config");
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      host: data.SERVER_HOST,
      port: data.SERVER_PORT,
    };
  } else {
    throw new Error("서버 설정 문서가 존재하지 않습니다.");
  }
}
