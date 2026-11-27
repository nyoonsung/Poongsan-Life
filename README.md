# 풍산 라이프 | POONGSAAN HIGH SCHOOL

실사풍 사진 배경과 인물 이미지를 사용하는 학교생활 시뮬레이션 웹 게임입니다. 픽셀 그래픽을 사용하지 않습니다.

## 플레이
GitHub Pages 배포 후 다음 주소에서 플레이할 수 있습니다.
https://nyoonsung.github.io/Poongsan-Life/

## 게임 구성
- 중3 겨울 오리엔테이션부터 고3 졸업까지 진행
- 이름, 성별, 능력치 200점 배분
- 여학생 플레이 시 고정 인연 노윤성, 남학생 플레이 시 무작위 여성 인연
- 300명 규모 학생 데이터, 성격·관심사·관계·룸메이트
- 수업, 동아리, 1인 1기, 야자, 기숙사, 시험과 학교 행사
- 선택에 따른 능력치·컨디션·스트레스·관계 변화
- 대학 진학 경쟁력·인기도·인간관계·활동·교사 평가·성장 종합 점수
- 총점·오버롤·전역 TOP 100 랭킹
- 브라우저 자동 저장과 이어하기

## Supabase
`config.js`에는 프로젝트 URL과 클라이언트 공개 키가 설정되어 있습니다.
Supabase 대시보드에서 **Authentication → Sign In / Providers → Anonymous Sign-Ins**를 활성화해야 온라인 랭킹 등록이 가능합니다.

점수 테이블은 `database/schema.sql`을 참고하세요. 기존 점수 기록이 있는 경우 테이블을 삭제하지 말고 마이그레이션을 적용하세요. 공개 키만 브라우저에 사용하며 service_role 또는 sb_secret 키는 넣지 마세요.

## 파일 구성
- `index.html`: 웹 진입점
- `config.js`: Supabase 공개 클라이언트 설정
- `assets-loader.js`: 압축 런타임 로더
- `assets/`: 주인공, 노윤성, 학교 배경 이미지
- `database/schema.sql`: 랭킹 테이블 스키마 참고
- `.github/workflows/pages.yml`: GitHub Pages 배포 자동화

## 저장 방식
진행 상황은 현재 브라우저의 localStorage에 저장됩니다. 온라인 순위 기록은 Supabase에 저장됩니다. 정식 서비스 전에는 점수 진위 검증을 서버 측으로 이전하는 것이 좋습니다.
