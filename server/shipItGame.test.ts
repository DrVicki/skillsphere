import { describe, expect, it } from "vitest";
import {
  SHIP_IT_COURSE_SLUG,
  SHIP_IT_GAME_URL,
  SHIP_IT_LESSON_TITLE,
  isShipItGameLesson,
} from "../client/src/lib/shipItGame";

describe("ShipIt game lesson", () => {
  it("matches the imported ShipIt Lesson 1 only", () => {
    expect(isShipItGameLesson(SHIP_IT_COURSE_SLUG, SHIP_IT_LESSON_TITLE)).toBe(true);
    expect(isShipItGameLesson(SHIP_IT_COURSE_SLUG, "ShipIt! Play the game! ")).toBe(true);
    expect(isShipItGameLesson("another-course", SHIP_IT_LESSON_TITLE)).toBe(false);
    expect(isShipItGameLesson(SHIP_IT_COURSE_SLUG, "Week 2 · Requirements")).toBe(false);
  });

  it("uses the confirmed public HTTPS source", () => {
    expect(SHIP_IT_GAME_URL).toBe("https://shipit-g93hvvld.manus.space/");
  });
});
