# BreadCloud_USER - Node.js 백엔드
Node.js를 활용하여 빵과 관련된 상품 판매 및 리뷰 서비스를 제공하는 웹 애플리케이션의 사용자 관련 기능을 담당하는 백엔드 서버입니다. .

##  사용 기술 스택
- Node.js: JavaScript 런타임 환경
- Express.js: 웹 애플리케이션 프레임워크
- MYSQL: MYSQL 데이터베이스
- Passport.js: 인증 미들웨어
- PM2: 프로세스 관리자
---

##  주요 기능
- **사용자 인증: 회원가입, 로그인, 로그아웃**
- **상품 조회: 빵 상품 목록, 상세 정보 확인**
- **장바구니: 상품 담기, 수량 변경, 삭제**
- **주문/결제: 주문 생성, 결제 처리, 주문 내역 조회**
- **회원 관리: 개인정보 조회 및 수정**

---

##  프로젝트 구조

```
BreadCloud_user/
├── config/                  # 애플리케이션 설정 파일
├── lib/                     # 라이브러리 및 유틸리티 함수
├── middlewares/             # 미들웨어 함수
├── public/                  # 정적 파일
├── routes/                  # 라우팅 설정
├── views/                   # 뷰 템플릿
├── .gitignore               # Git에서 추적하지 않을 파일 목록
├── app.js                   # 애플리케이션 엔트리 포인트
├── ecosystem.config.js      # PM2 설정 파일
├── package.json             # 프로젝트 메타 정보 및 의존성
└── package-lock.json        # 정확한 의존성 버전 관리

```
##  API 문서

```
1. 사용자 인증
메서드	경로	설명	요청 예시	응답 예시
POST	/auth/signup	회원가입	{ "email": "...", "password": "...", "name": "..." }	{ "success": true, "message": "회원가입 완료" }
POST	/auth/login	로그인	{ "email": "...", "password": "..." }	{ "success": true, "token": "JWT토큰" }
POST	/auth/logout	로그아웃	-	{ "success": true }

2. 상품 조회
메서드	경로	설명	요청 예시	응답 예시
GET	/products	상품 목록 조회	-	[ { "id":1, "name":"크루아상", "price":3000 }, ... ]
GET	/products/:id	상품 상세 조회	-	{ "id":1, "name":"크루아상", "price":3000, "description":"..." }

3. 장바구니
메서드	경로	설명	요청 예시	응답 예시
POST	/cart	장바구니에 상품 추가	{ "productId":1, "quantity":2 }	{ "success": true, "cart":[ ... ] }
PUT	/cart/:id	수량 변경	{ "quantity":3 }	{ "success": true }
DELETE	/cart/:id	상품 삭제	-	{ "success": true }
GET	/cart	장바구니 조회	-	[ { "productId":1, "quantity":2 }, ... ]

4. 주문 / 결제
메서드	경로	설명	요청 예시	응답 예시
POST	/orders	주문 생성	{ "cart":[ ... ], "paymentMethod":"card" }	{ "success": true, "orderId":123 }
GET	/orders/:id	주문 상세 조회	-	{ "orderId":123, "status":"결제완료", "items":[ ... ] }
GET	/orders	전체 주문 내역 조회	-	[ { "orderId":123, "status":"결제완료", ... }, ... ]

5. 회원 관리
메서드	경로	설명	요청 예시	응답 예시
GET	/users/me	내 정보 조회	-	{ "id":1, "email":"...", "name":"..." }
PUT	/users/me	내 정보 수정	{ "name":"새 이름" }	{ "success": true }
```
