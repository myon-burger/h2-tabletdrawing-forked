import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "../.styles/MainPage.module.css";
import { db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { loadConstants, selectConstants } from "../store/slices/constantsSlice";

const MODAL_STYLES = {
  overlay: {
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
  },
  modal: {
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
    padding: 32,
    minWidth: 340,
    maxWidth: 500,
    width: "90%",
    position: "relative",
    maxHeight: "80vh",
    overflowY: "auto",
  },
  title: {
    marginTop: 0,
    marginBottom: 24,
    textAlign: "center",
    color: "#2d3a4a",
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    color: "#3b4c5a",
    fontWeight: "bold",
  },
  ipContainer: {
    display: "flex",
    gap: 6,
    marginTop: 8,
  },
  ipInput: {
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
  },
  ipDot: {
    fontSize: 18,
    color: "#888",
  },
  input: {
    width: "100%",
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
  },
  error: {
    color: "#e74c3c",
    marginBottom: 12,
    textAlign: "center",
  },
  success: {
    color: "#27ae60",
    marginBottom: 12,
    textAlign: "center",
  },
  buttonContainer: {
    display: "flex",
    gap: 10,
    justifyContent: "center",
    marginTop: 12,
  },
  saveButton: {
    background: "#2d8cff",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px 24px",
    fontWeight: 600,
    fontSize: 16,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(45,140,255,0.08)",
    transition: "background 0.2s",
  },
  closeButton: {
    background: "#f4f6fa",
    color: "#2d3a4a",
    border: "1px solid #bfc8d6",
    borderRadius: 8,
    padding: "10px 24px",
    fontWeight: 500,
    fontSize: 16,
    cursor: "pointer",
    transition: "background 0.2s",
  },
};

const AdminModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const reduxConstants = useSelector(selectConstants);

  const [config, setConfig] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Redux에서 상수 불러와서 로컬 상태 초기화
  useEffect(() => {
    const initialConfig = {};

    Object.keys(reduxConstants).forEach((key) => {
      if (key === "SERVER_HOST") {
        initialConfig[key] = reduxConstants[key].split(".");
      } else if (key === "SERVER_PORT") {
        initialConfig[key] = reduxConstants[key].toString();
      } else {
        initialConfig[key] = reduxConstants[key].toString();
      }
    });

    setConfig(initialConfig);
  }, [reduxConstants]);

  // HOST 입력값 변경 핸들러
  const handleHostChange = (idx, value) => {
    if (/^\d{0,3}$/.test(value)) {
      const newHost = [...(config.SERVER_HOST || ["", "", "", ""])];
      newHost[idx] = value;
      setConfig({ ...config, SERVER_HOST: newHost });
    }
  };

  // 일반 필드 입력값 변경 핸들러
  const handleFieldChange = (key, value) => {
    if (key === "SERVER_PORT") {
      if (/^\d{0,5}$/.test(value)) {
        setConfig({ ...config, [key]: value });
      }
    } else if (/^\d*$/.test(value)) {
      setConfig({ ...config, [key]: value });
    } else {
      setConfig({ ...config, [key]: value });
    }
  };

  // 저장 버튼 클릭
  const handleSave = async () => {
    setError("");
    setSuccess("");

    // SERVER_HOST 유효성 검사
    if (config.SERVER_HOST) {
      const hostFields = config.SERVER_HOST;
      if (
        hostFields.length !== 4 ||
        hostFields.some(
          (f) =>
            f === "" || isNaN(Number(f)) || Number(f) < 0 || Number(f) > 255
        )
      ) {
        setError("올바른 IP 주소를 입력하세요.");
        return;
      }
    }

    // SERVER_PORT 유효성 검사
    if (config.SERVER_PORT) {
      const portNum = Number(config.SERVER_PORT);
      if (
        config.SERVER_PORT === "" ||
        isNaN(portNum) ||
        portNum < 1 ||
        portNum > 65535
      ) {
        setError("올바른 포트 번호를 입력하세요.");
        return;
      }
    }

    setSaving(true);
    try {
      const docRef = doc(db, "config", "server");
      const dataToSave = {};

      // 각 필드를 적절한 형식으로 변환하여 저장
      Object.keys(config).forEach((key) => {
        if (key === "SERVER_HOST") {
          dataToSave[key] = config[key].join(".");
        } else if (key === "SERVER_PORT") {
          dataToSave[key] = Number(config[key]);
        } else if (/^\d+$/.test(config[key])) {
          dataToSave[key] = Number(config[key]);
        } else {
          dataToSave[key] = config[key];
        }
      });

      await setDoc(docRef, dataToSave, { merge: true });

      // Firebase에 저장 후 Redux 상태 다시 로드
      await dispatch(loadConstants()).unwrap();

      setSuccess("저장되었습니다!");

      // 1초 후 모달 닫기
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (e) {
      setError("저장에 실패했습니다.");
      setSaving(false);
    }
  };

  // 필드 렌더링
  const renderField = (key, value) => {
    if (key === "SERVER_HOST") {
      return (
        <div style={MODAL_STYLES.fieldContainer} key={key}>
          <label>
            <div style={MODAL_STYLES.label}>{key}</div>
            <div style={MODAL_STYLES.ipContainer}>
              {(value || ["", "", "", ""]).map((field, idx) => (
                <React.Fragment key={idx}>
                  <input
                    type="text"
                    value={field}
                    maxLength={3}
                    style={MODAL_STYLES.ipInput}
                    onChange={(e) =>
                      handleHostChange(
                        idx,
                        e.target.value.replace(/[^0-9]/g, "")
                      )
                    }
                  />
                  {idx < 3 && <span style={MODAL_STYLES.ipDot}>.</span>}
                </React.Fragment>
              ))}
            </div>
          </label>
        </div>
      );
    } else if (key === "SERVER_PORT") {
      return (
        <div style={MODAL_STYLES.fieldContainer} key={key}>
          <label>
            <div style={MODAL_STYLES.label}>{key}</div>
            <input
              type="text"
              value={value}
              maxLength={5}
              style={{ ...MODAL_STYLES.input, width: 90 }}
              onChange={(e) =>
                handleFieldChange(key, e.target.value.replace(/[^0-9]/g, ""))
              }
            />
          </label>
        </div>
      );
    } else {
      return (
        <div style={MODAL_STYLES.fieldContainer} key={key}>
          <label>
            <div style={MODAL_STYLES.label}>{key}</div>
            <input
              type="text"
              value={value}
              style={MODAL_STYLES.input}
              onChange={(e) => handleFieldChange(key, e.target.value)}
            />
          </label>
        </div>
      );
    }
  };

  return (
    <div className={styles.adminModalOverlay} style={MODAL_STYLES.overlay}>
      <div className={styles.adminModal} style={MODAL_STYLES.modal}>
        <h2 style={MODAL_STYLES.title}>관리자 창</h2>

        {Object.keys(config).map((key) => renderField(key, config[key]))}

        {error && <div style={MODAL_STYLES.error}>{error}</div>}
        {success && <div style={MODAL_STYLES.success}>{success}</div>}

        <div style={MODAL_STYLES.buttonContainer}>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              ...MODAL_STYLES.saveButton,
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "저장 중..." : "저장"}
          </button>
          <button onClick={onClose} style={MODAL_STYLES.closeButton}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminModal;
