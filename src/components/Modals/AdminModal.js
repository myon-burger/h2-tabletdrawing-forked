import React, { useEffect, useState } from "react";
import styles from "../../styles/MainPage.module.css";
import { db } from "../../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AdminModal = ({ onClose }) => {
  const [hostFields, setHostFields] = useState(["", "", "", ""]);
  const [port, setPort] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Firestore에서 기본값 불러오기
  useEffect(() => {
    async function fetchConfig() {
      try {
        const docRef = doc(db, "config", "server");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.SERVER_HOST) {
            setHostFields(data.SERVER_HOST.split("."));
          }
          if (data.SERVER_PORT) {
            setPort(data.SERVER_PORT.toString());
          }
        }
      } catch (e) {
        setError("설정 정보를 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchConfig();
  }, []);

  // 입력값 변경 핸들러
  const handleHostChange = (idx, value) => {
    // 숫자만 입력, 0~255 제한
    if (/^\d{0,3}$/.test(value)) {
      const newFields = [...hostFields];
      newFields[idx] = value;
      setHostFields(newFields);
    }
  };

  const handlePortChange = (value) => {
    // 숫자만 입력, 0~65535 제한
    if (/^\d{0,5}$/.test(value)) {
      setPort(value);
    }
  };

  // 저장 버튼 클릭
  const handleSave = async () => {
    setError("");
    // 유효성 검사
    if (
      hostFields.length !== 4 ||
      hostFields.some(
        (f) => f === "" || isNaN(Number(f)) || Number(f) < 0 || Number(f) > 255
      )
    ) {
      setError("올바른 IP 주소를 입력하세요.");
      return;
    }
    if (
      port === "" ||
      isNaN(Number(port)) ||
      Number(port) < 1 ||
      Number(port) > 65535
    ) {
      setError("올바른 포트 번호를 입력하세요.");
      return;
    }

    setSaving(true);
    try {
      const docRef = doc(db, "config", "server");
      await setDoc(
        docRef,
        {
          SERVER_HOST: hostFields.join("."),
          SERVER_PORT: Number(port),
        },
        { merge: true }
      );
      onClose();
    } catch (e) {
      setError("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={styles.adminModalOverlay}
      style={{
        background: "rgba(0,0,0,0.35)",
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        className={styles.adminModal}
        style={{
          background: "#fff",
          borderRadius: 16,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          padding: 32,
          minWidth: 340,
          maxWidth: 400,
          width: "90%",
          position: "relative",
        }}
      >
        <h2
          style={{
            marginTop: 0,
            marginBottom: 24,
            textAlign: "center",
            color: "#2d3a4a",
          }}
        >
          관리자 창
        </h2>
        {loading ? (
          <div>불러오는 중...</div>
        ) : (
          <>
            <div style={{ marginBottom: 20 }}>
              <label>
                <b style={{ color: "#3b4c5a" }}>SERVER_HOST</b>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  {hostFields.map((field, idx) => (
                    <React.Fragment key={idx}>
                      <input
                        type="text"
                        value={field}
                        maxLength={3}
                        style={{
                          width: 44,
                          height: 36,
                          border: "none",
                          borderBottom: "2px solid #bfc8d6",
                          borderRadius: 0,
                          textAlign: "center",
                          fontSize: 16,
                          outline: "none",
                          background: "transparent",
                          transition: "border-bottom 0.2s",
                        }}
                        onChange={(e) =>
                          handleHostChange(
                            idx,
                            e.target.value.replace(/[^0-9]/g, "")
                          )
                        }
                      />
                      {idx < 3 && (
                        <span style={{ fontSize: 18, color: "#888" }}>.</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </label>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label>
                <b style={{ color: "#3b4c5a" }}>SERVER_PORT</b>
                <br />
                <input
                  type="text"
                  value={port}
                  maxLength={5}
                  style={{
                    width: 90,
                    height: 36,
                    marginTop: 8,
                    border: "none",
                    borderBottom: "2px solid #bfc8d6",
                    borderRadius: 0,
                    fontSize: 16,
                    paddingLeft: 8,
                    outline: "none",
                    background: "transparent",
                    transition: "border-bottom 0.2s",
                  }}
                  onChange={(e) =>
                    handlePortChange(e.target.value.replace(/[^0-9]/g, ""))
                  }
                />
              </label>
            </div>
            {error && (
              <div
                style={{
                  color: "#e74c3c",
                  marginBottom: 12,
                  textAlign: "center",
                }}
              >
                {error}
              </div>
            )}
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                marginTop: 12,
              }}
            >
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  background: "#2d8cff",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "10px 24px",
                  fontWeight: 600,
                  fontSize: 16,
                  cursor: saving ? "not-allowed" : "pointer",
                  boxShadow: "0 2px 8px rgba(45,140,255,0.08)",
                  transition: "background 0.2s",
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? "저장 중..." : "저장"}
              </button>
              <button
                onClick={onClose}
                style={{
                  background: "#f4f6fa",
                  color: "#2d3a4a",
                  border: "1px solid #bfc8d6",
                  borderRadius: 8,
                  padding: "10px 24px",
                  fontWeight: 500,
                  fontSize: 16,
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
              >
                닫기
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminModal;
