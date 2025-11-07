import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

// ──────────────────────────────────────────────
// tablet_config 문서에서 상수값들 가져오기
export async function fetchConstants(keys) {
  const docRef = doc(db, "config", "tablet_config"); // 컬렉션: config, 문서: tablet_config
  const snapshot = await getDoc(docRef);
  const data = snapshot.exists() ? snapshot.data() : {};
  const result = {};
  for (const key of keys) {
    // console.log(
    //   `[fetchConstants] key: ${key}, exists: ${key in data}, value:`,
    //   key in data ? data[key] : undefined
    // );
    result[key] = key in data ? data[key] : undefined;
  }
  return result;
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
  // console.log(
  //   `[fetchConstant] key: ${key}, exists: ${key in data}, value:`,
  //   key in data ? data[key] : undefined
  // );
  return key in data ? data[key] : undefined;
}
