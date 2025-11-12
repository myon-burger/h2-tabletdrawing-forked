import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

/**
 * tablet_config 문서의 모든 상수값 가져오기
 * @returns {Promise<Object>} - 모든 상수값을 포함한 객체
 */
export async function fetchAllConstants() {
  const docRef = doc(db, "config", "tablet_config");
  const snapshot = await getDoc(docRef);
  return snapshot.exists() ? snapshot.data() : {};
}

/**
 * tablet_config 문서에서 단일 상수값 가져오기
 * @param {string} key - 가져올 상수의 키
 * @returns {Promise<any>} - 상수값
 */
export async function fetchConstant(key) {
  const docRef = doc(db, "config", "tablet_config");
  const snapshot = await getDoc(docRef);
  const data = snapshot.exists() ? snapshot.data() : {};
  return key in data ? data[key] : undefined;
}
