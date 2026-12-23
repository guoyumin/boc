import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CUSTOM_ROLE_ICONS } from "../custom-role-icons";
import { canonicalRole, isMaskIcon, isOfficialRole, roleIconSrc, roleSlug, roleTeam } from "../roles";

describe("角色名匹配", () => {
  it("官方写法直接对上", () => {
    expect(roleSlug("厨师")).toBe("chef");
    expect(roleTeam("麻脸巫婆")).toBe("evil");
  });

  it("少个连字符、多个空格也能对上（诺-达鲺 / 诺达鲺）", () => {
    expect(roleSlug("诺达鲺")).toBe("nodashii");
    expect(roleSlug("诺 - 达鲺")).toBe("nodashii");
    expect(roleTeam("诺达鲺")).toBe("evil");
    expect(isOfficialRole("诺达鲺")).toBe(true);
  });

  it("canonicalRole 收敛成官方写法，认不出来的原样返回，空的当通用", () => {
    expect(canonicalRole("诺达鲺")).toBe("诺-达鲺");
    expect(canonicalRole(" 厨师 ")).toBe("厨师");
    expect(canonicalRole("自制角色")).toBe("自制角色");
    expect(canonicalRole("")).toBe("通用");
    expect(canonicalRole("通用")).toBe("通用");
  });

  it("自制角色按名字显示彩色图标，不改变官方角色判定和阵营", () => {
    expect(roleIconSrc(" 钦 天 监 ")).toBe("/roles/cn-qintianjian.webp");
    expect(roleIconSrc("画皮")).toBe("/roles/cn-huapi.webp");
    expect(roleIconSrc("寂")).toBe("/roles/cn-ji.webp");
    expect(roleIconSrc("戏子（改）")).toBe(roleIconSrc("戏子"));
    expect(isOfficialRole("画皮")).toBe(false);
    expect(roleTeam("画皮")).toBeNull();
  });

  it("所有自制角色都能匹配到已收录的本地图标", () => {
    for (const [role, slug] of CUSTOM_ROLE_ICONS) {
      expect(roleSlug(role), role).toBe(slug);
      expect(isMaskIcon(role), role).toBe(false);
      expect(existsSync(join("public", roleIconSrc(role))), role).toBe(true);
    }
  });

  it("认不出来的回落到门环纹样、不分阵营", () => {
    expect(roleSlug("不存在")).toBe("generic");
    expect(isMaskIcon("不存在")).toBe(true);
    expect(roleSlug("通用")).toBe("generic");
    expect(roleTeam("通用")).toBeNull();
    expect(isOfficialRole("通用")).toBe(false);
  });
});
