# H2-Tablet_Drawing_App

H2-Tablet_Drawing_App은 **태블릿 기반 드로잉 애플리케이션**으로, 사용자가 그린 드로잉을 바탕으로 AI 이미지 및 미디어 아트를 생성하고 연출할 수 있는 기능을 제공합니다.

**이미지 생성 및 연출은 별도의 [로컬 서버](#서버-통신)와 Unity 환경이 필요합니다.**

- 사양: 갤럭시탭 S7 FE / 12.4인치 / 16:10 비율(2560:1600)

## Index

- [Main Page](#main-page)
- [Drawing Page](#drawing-page)
- [Complete Page](#complete-page)
- [Build](#build)
- [Firebase](#firebase)
- [Server](#서버-통신)

## 기술 스택 (Tech Stack)

### Frontend
- **JavaScript**: 애플리케이션 핵심 로직 및 동적 인터랙션 구현
- **React**: 컴포넌트 기반 UI 구성 및 사용자 경험 최적화
- **Redux**: 전역 상태 관리 및 데이터 흐름의 일관성 유지

### Platform & Backend
- **Capacitor**: 웹 애플리케이션의 네이티브 앱(iOS/Android) 환경 구축
- **Firebase**: 실시간 데이터베이스, 인증 및 호스팅 관리
- **Python (Local Server)**: AI 이미지 생성 모델 구동 및 데이터 처리

### Media Art
- **Unity**: 실시간 렌더링을 활용한 미디어 아트 시각화 및 연출

## Main Page

![Main Page Image](./.README-Img/main.png)

메인 페이지에서는 앱의 제목과 부제목을 제공하며, 드로잉 페이지로 이동할 수 있는 **시작하기 버튼**을 제공합니다.

우측 상단의 숨겨진 버튼을 빠르게 3번 터치하면 **관리자 모달**이 표시됩니다.

![Admin Modal Image](./.README-Img/admin.png)

관리자 모달을 통해 Firebase 통신으로 태블릿 설정을 변경할 수 있습니다.

## Drawing Page

![Drawing Page Image](./.README-Img/drawing.png)

드로잉 페이지는 사용자가 그림을 그릴 수 있는 캔버스를 제공합니다. 기본적으로 펜으로 그리기, 지우개, 전체 지우기 기능을 지원하며, 상단 버튼을 통해 가이드를 표시하거나 메인 페이지로 돌아갈 수 있습니다.

**제출하기 버튼**을 누르면 점선으로 표시된 영역 내의 그림을 인식하여 서버와 통신 가능한 데이터로 변환합니다.

사용자의 드로잉이 유효하지 않을 경우, 경고창이 표시됩니다.

![Warning Image](./.README-Img/warning.png)

유효한 데이터가 입력되면 **카테고리 선택 모달**이 표시됩니다.

![Category Modal Image](./.README-Img/category.png)

카테고리를 선택하면 서버와의 통신이 시작되며, 통신이 완료될 때까지 **Processing 모달**이 표시됩니다.

![Processing Modal Image](./.README-Img/processing.png)

## Complete Page

![Complete Page Image](./.README-Img/complete.png)

완료 페이지에서는 AI가 사용자의 드로잉을 분석하여 유사한 섬을 매칭한 뒤, 해당 섬의 정보와 사진, 그리고 선택한 카테고리로 생성된 AI 이미지를 제공합니다.

**저장하기 버튼**을 누르면 생성된 이미지와 함께 이미지를 저장할 수 있는 QR 코드가 제공됩니다.

![Save Modal Image](./.README-Img/save.png)

## Build

이 프로젝트를 빌드하려면 다음 순서로 실행하세요 (권장: pnpm).

1. 설치 (install)
2. 빌드 (build)
3. Android 프로젝트 준비 및 실행 (android) — Android Studio 필요

pnpm 설치 (pnpm이 설치되어 있지 않은 경우):

```bash
npm install -g pnpm
```

pnpm (권장)

```bash
pnpm install
pnpm build
pnpm run android
pnpm run studio
```

npm (대안)

```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

참고:

- 자세한 스크립트 명령어 내용은 [**package.json - scripts**](./package.json)을 확인하세요.
- Android 빌드를 위해 Android Studio 설치가 필요합니다.

## Firebase

이 프로젝트는 Firebase를 사용하여 데이터베이스와 호스팅을 관리합니다. Firebase 설정은 `firebase.json`에서 확인할 수 있습니다.

### Firebase 설정 및 배포 방법

1. Firebase CLI에 로그인합니다:

   ```bash
   firebase login
   ```

2. 필요한 Firebase 설정, 규칙, 함수 등을 수정합니다.

3. 수정한 내용을 배포합니다:

   ```bash
   firebase deploy
   ```

4. 특정 항목만 배포하려면 `--only` 옵션을 사용합니다:

   ```bash
   firebase deploy --only <항목>
   ```

   예: 데이터베이스 규칙만 배포하려면:

   ```bash
   firebase deploy --only firestore:rules
   ```

Firebase 설정 및 배포에 대한 자세한 내용은 [Firebase 공식 문서](https://firebase.google.com/docs)를 참고하세요.

## 서버 통신

이 애플리케이션은 Firebase와 로컬 서버를 통해 데이터를 주고받으며, 다음과 같은 통신 흐름과 구조를 따릅니다.

### 통신 Flow

1. **스케치 저장**: 사용자가 그린 스케치를 Firebase에 저장합니다.
2. **섬 ID 요청**: 저장된 스케치를 기반으로 서버에 `GET` 요청을 보내 섬 ID(`island_id`)를 반환받습니다.
3. **이미지 생성 요청**: 정의된 Json 데이터 구조로 `POST` 요청을 서버로 전송합니다.
4. **AI 이미지 생성 및 업데이트**: 서버는 AI 이미지를 생성하고, 결과를 Firebase에 업데이트합니다.
5. **결과 반환**: 서버에서 생성된 AI 이미지를 클라이언트로 반환합니다.

### 데이터 구조

#### 서버 전송용 JSON 구조

서버로 전송되는 JSON 데이터는 다음과 같은 구조를 가집니다:

```javascript
const sketchJson = {
  drawingData: {
    island_id, // 서버에서 반환된 섬 ID
    category, // 사용자가 선택한 카테고리
    canvasWidth, // 캔버스의 너비
    canvasHeight, // 캔버스의 높이
    shapeData: shapesData || { points: "[]" }, // 드로잉 데이터 (기본값: 배열을 문자열로 치환한 것)
  },
};
```

### 엔드포인트

서버와의 통신에 사용되는 주요 엔드포인트는 다음과 같습니다:

1. **섬 ID 반환 요청** (`GET` 요청):

   ```javascript
   const SERVER_URL = `http://${host}:${port}/retrieve_island`;
   ```

2. **AI 이미지 생성 요청** (`POST` 요청):

   ```javascript
   const SERVER_URL = `http://${host}:${port}/generate_image`;
   ```

`host`와 `port`는 로컬 서버의 주소와 포트를 나타내며, 환경에 따라 설정이 필요합니다.

서버 통신과 관련된 추가적인 구현 세부사항은 다음 파일들을 참고하세요:

- [**src/server/Client.js**](./src/server/Client.js): 서버와 클라이언트 간의 통신 로직이 구현된 파일입니다.
- [**src/utils/serverUtils.js**](./src/utils/serverUtils.js): 서버와 관련된 유틸리티 함수들이 포함된 파일입니다.
