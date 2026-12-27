// GET /categories가 아직 없어서 백엔드 V1__init.sql의 기본 데이터를 그대로 옮겼다.
// id는 INSERT 순서. API가 생기면 이 파일을 API 호출로 바꾼다
export const CATEGORIES = [
  { id: 1, name: '디지털기기' },
  { id: 2, name: '생활가전' },
  { id: 3, name: '가구·인테리어' },
  { id: 4, name: '의류' },
  { id: 5, name: '도서' },
  { id: 6, name: '스포츠·레저' },
  { id: 7, name: '기타' },
] as const

export function categoryName(id: number): string | null {
  return CATEGORIES.find((c) => c.id === id)?.name ?? null
}
