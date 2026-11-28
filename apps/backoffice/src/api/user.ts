import { getInstance } from "./client.ts";

const client = getInstance();

export type User = {
  id: string;
  email: string;
  name: string;
  /** 권한 비트 플래그 (숫자 문자열). DIENEN=1 · TEACHER=2 · MANAGE_PERMISSION=4 */
  permission: string;
  /** 프로필 사진 URL */
  picture?: string;
  grade?: number | null;
  class?: number | null;
  gender?: "male" | "female" | null;
  /** 검색 응답에는 없음 (학번 번호는 개인정보 API 로 따로 조회) */
  number?: number | null;
};

/** 백엔드 `PermissionValues` 와 같은 순서 (비트 위치) */
export const PERMISSIONS = ["DIENEN", "TEACHER", "MANAGE_PERMISSION"] as const;
export type Permission = (typeof PERMISSIONS)[number];

/** 숫자 문자열 권한 → 권한 목록 */
export const parsePermission = (value: string | number | null | undefined): Permission[] => {
  const bits = Number(value) || 0;
  return PERMISSIONS.filter((_, i) => (bits & (2 ** i)) !== 0);
};

export const searchUser = async (name: string): Promise<User[]> => {
  return (await client.get(`/manage/user/search?name=${encodeURIComponent(name)}`)).data;
};

/** 사용자의 권한을 통째로 바꿉니다. (POST /manage/user/permission/set) */
export const setUserPermission = async (id: string, permissions: Permission[]): Promise<User> => {
  return (await client.post("/manage/user/permission/set", { id, permissions })).data;
};
