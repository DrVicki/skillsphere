export const SHIP_IT_COURSE_SLUG =
  "ship-it-the-full-stack-sprint-by-dr-vicki-bealman-1796323006141";

export const SHIP_IT_GAME_URL = "https://shipit-g93hvvld.manus.space/";

export const SHIP_IT_LESSON_TITLE = "ShipIt! Play the game!";

export function isShipItGameLesson(
  courseSlug?: string | null,
  moduleTitle?: string | null
): boolean {
  return (
    courseSlug === SHIP_IT_COURSE_SLUG &&
    moduleTitle?.trim().toLocaleLowerCase() ===
      SHIP_IT_LESSON_TITLE.toLocaleLowerCase()
  );
}
