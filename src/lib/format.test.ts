import { describe, it, expect } from "vitest";
import { formatFeedDate } from "./format";

const at = (iso: string) => new Date(iso);

describe("formatFeedDate", () => {
  const now = at("2026-08-31T18:00:00Z");

  it("segundos/minutos atrás -> relativo em minutos, mínimo 1", () => {
    expect(formatFeedDate(at("2026-08-31T17:59:50Z"), now)).toBe("há 1 min");
    expect(formatFeedDate(at("2026-08-31T17:40:00Z"), now)).toBe("há 20 min");
  });

  it("menos de 24h -> relativo em horas", () => {
    expect(formatFeedDate(at("2026-08-31T15:00:00Z"), now)).toBe("há 3 h");
    expect(formatFeedDate(at("2026-08-30T19:00:00Z"), now)).toBe("há 23 h");
  });

  it("entre 1 e 6 dias -> relativo em dias, com singular", () => {
    expect(formatFeedDate(at("2026-08-30T18:00:00Z"), now)).toBe("há 1 dia");
    expect(formatFeedDate(at("2026-08-28T18:00:00Z"), now)).toBe("há 3 dias");
  });

  it("7 dias ou mais -> data absoluta", () => {
    expect(formatFeedDate(at("2026-08-24T18:00:00Z"), now)).toBe("24 de ago");
    expect(formatFeedDate(at("2026-08-12T09:00:00Z"), now)).toBe("12 de ago");
  });

  it("data futura (relógio dessincronizado) não fica negativa", () => {
    expect(formatFeedDate(at("2026-08-31T18:05:00Z"), now)).toBe("há 1 min");
  });
});
