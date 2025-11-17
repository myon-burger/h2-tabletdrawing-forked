import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/AdminModal.module.css";
import { db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { loadConstants, selectConstants } from "../store/slices/constantsSlice";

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
      const docRef = doc(db, "config", "tablet_config");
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
    } catch (e) {
      setError("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  // 필드 렌더링
  const renderHostAndPort = (host, port) => (
    <div className={styles.fieldContainer} key="SERVER_HOST_PORT">
      <label>
        <div className={styles.fieldLabel}>SERVER_HOST : PORT</div>
        <div className={styles.ipContainer}>
          {(host || ["", "", "", ""]).map((field, idx) => (
            <React.Fragment key={idx}>
              <input
                type="text"
                value={field}
                maxLength={3}
                className={styles.ipInput}
                onChange={(e) =>
                  handleHostChange(idx, e.target.value.replace(/[^0-9]/g, ""))
                }
              />
              {idx < 3 && <span className={styles.ipDot}>.</span>}
            </React.Fragment>
          ))}
          <span className={styles.ipColon} style={{ margin: "0 8px" }}>
            :
          </span>
          <input
            type="text"
            value={port}
            maxLength={5}
            className={styles.input}
            style={{ width: 60 }}
            onChange={(e) =>
              handleFieldChange(
                "SERVER_PORT",
                e.target.value.replace(/[^0-9]/g, "")
              )
            }
          />
        </div>
      </label>
    </div>
  );

  // 일반 필드 렌더링 함수 추가
  const renderField = (key, value) => (
    <div className={styles.fieldContainer} key={key}>
      <label>
        <div className={styles.fieldLabel}>{key}</div>
        <input
          type="text"
          value={value}
          className={styles.input}
          onChange={(e) => handleFieldChange(key, e.target.value)}
        />
      </label>
    </div>
  );

  return (
    <div className={`${commonStyles.modalOverlay} ${styles.modalOverlay}`}>
      <div className={`${commonStyles.modalBox} ${styles.modalBox}`}>
        <h2 className={commonStyles.modalTitle}>관리자 창</h2>

        {/* SERVER_HOST와 SERVER_PORT를 한 줄로 렌더링 */}
        {renderHostAndPort(
          config.SERVER_HOST && Array.isArray(config.SERVER_HOST)
            ? config.SERVER_HOST
            : ["", "", "", ""],
          config.SERVER_PORT ?? ""
        )}

        {/* 나머지 필드들 렌더링 (QUEUE_COUNT, SERVER_HOST, SERVER_PORT 제외) */}
        {Object.keys(config)
          .filter(
            (key) =>
              key !== "SERVER_HOST" &&
              key !== "SERVER_PORT" &&
              key !== "QUEUE_COUNT"
          )
          .map((key) => renderField(key, config[key]))}

        {error && <div className={styles.error}>{error}</div>}
        {success && <div className={styles.success}>{success}</div>}

        <div className={commonStyles.buttonContainer}>
          <button
            onClick={onClose}
            className={`${commonStyles.button} ${commonStyles.buttonSecondary}`}
            disabled={saving}
          >
            닫기
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`${commonStyles.button} ${commonStyles.buttonPrimary}`}
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminModal;
