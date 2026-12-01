import { describe, it, expect } from "vitest";
import { parseMessageLinks } from "@/lib/groups/linkParser";

describe("parseMessageLinks", () => {
  it("parses plain text without links", () => {
    expect(parseMessageLinks("Nos vemos a las 23 hs en el bar")).toEqual([
      { type: "text", value: "Nos vemos a las 23 hs en el bar" },
    ]);
  });

  it("parses https and http links and preserves surrounding text", () => {
    const res = parseMessageLinks(
      "Mirá el lineup acá https://soundcloud.com/vessel/live y avisame"
    );
    expect(res).toEqual([
      { type: "text", value: "Mirá el lineup acá " },
      {
        type: "link",
        href: "https://soundcloud.com/vessel/live",
        label: "https://soundcloud.com/vessel/live",
        isInternal: false,
      },
      { type: "text", value: " y avisame" },
    ]);
  });

  it("normalizes www. URLs to https://", () => {
    const res = parseMessageLinks("Data oficial en www.argentina.gob.ar/salud.");
    expect(res).toEqual([
      { type: "text", value: "Data oficial en " },
      {
        type: "link",
        href: "https://www.argentina.gob.ar/salud",
        label: "www.argentina.gob.ar/salud",
        isInternal: false,
      },
      { type: "text", value: "." },
    ]);
  });

  it("trims unmatched trailing punctuation while keeping balanced parens", () => {
    const res = parseMessageLinks(
      "(ver https://en.wikipedia.org/wiki/Techno_(music))!"
    );
    expect(res).toEqual([
      { type: "text", value: "(ver " },
      {
        type: "link",
        href: "https://en.wikipedia.org/wiki/Techno_(music)",
        label: "https://en.wikipedia.org/wiki/Techno_(music)",
        isInternal: false,
      },
      { type: "text", value: ")!" },
    ]);
  });

  it("rejects unsafe protocols like javascript:, data:, and vbscript:", () => {
    const unsafeInputs = [
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "javascript:https://evil.com",
    ];

    unsafeInputs.forEach((input) => {
      const segments = parseMessageLinks(input);
      expect(segments.some((s) => s.type === "link")).toBe(false);
    });
  });

  it("marks same-origin URLs as internal links", () => {
    const res = parseMessageLinks(
      "Sumate: https://vessel.app/groups/grp-1?code=ABC123",
      "https://vessel.app"
    );
    expect(res).toEqual([
      { type: "text", value: "Sumate: " },
      {
        type: "link",
        href: "https://vessel.app/groups/grp-1?code=ABC123",
        label: "https://vessel.app/groups/grp-1?code=ABC123",
        isInternal: true,
      },
    ]);
  });
});
