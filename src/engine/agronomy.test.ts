import { describe, it, expect } from "vitest";
import {
  computeDewPoint,
  computeFao56Et0,
  computeIrrigationPlan,
  computeDiseaseRisk,
  computeColdChainAdvisory,
  computeDistrictStressIndex,
} from "./agronomy";

describe("KisanPulse UP Agronomic Engine", () => {
  it("computes realistic dew point for Lucknow winter conditions", () => {
    const dp = computeDewPoint(13.2, 79);
    expect(dp).toBeGreaterThan(8.5);
    expect(dp).toBeLessThan(11.0);
  });

  it("computes FAO-56 Penman-Monteith ET0 within realistic UP winter range", () => {
    const { et0Mm, vpdKpa } = computeFao56Et0({
      tempMaxC: 22,
      tempMinC: 9,
      humidityMeanPct: 72,
      windKmh: 8,
      latDeg: 26.85,
      dayOfYear: 364,
      cloudPct: 20,
    });
    expect(et0Mm).toBeGreaterThan(1.0);
    expect(et0Mm).toBeLessThan(4.5);
    expect(vpdKpa).toBeGreaterThan(0.2);
  });

  it("flags high potato late blight risk under persistent cool humid hours", () => {
    const hourly = Array.from({ length: 48 }, (_, i) => ({
      time: `2026-12-30T${String(i % 24).padStart(2, "0")}:00`,
      tempC: 15,
      humidityPct: 88,
      windKmh: 6,
      precipMm: 0,
      cloudPct: 80,
    }));
    const risk = computeDiseaseRisk("potato", hourly);
    expect(risk.score).toBeGreaterThanOrEqual(75);
    expect(risk.level).toBe("critical");
    expect(risk.favorableHours).toBe(48);
  });

  it("computes irrigation deficit and liters/acre for wheat", () => {
    const daily = Array.from({ length: 7 }, (_, i) => ({
      date: `2026-12-${24 + i}`,
      tempMaxC: 24,
      tempMinC: 10,
      humidityMeanPct: 60,
      windMeanKmh: 10,
      precipSumMm: 0,
    }));
    const plan = computeIrrigationPlan("wheat", daily, 26.85);
    expect(plan.etc7DayMm).toBeGreaterThan(10);
    expect(plan.litersPerAcre).toBeGreaterThan(40000);
  });

  it("shortens safe cold-chain transit hours at higher ambient temperature", () => {
    const cool = computeColdChainAdvisory("potato", 15, 70, "Agra Navin Mandi");
    const hot = computeColdChainAdvisory("potato", 30, 88, "Agra Navin Mandi");
    expect(hot.safeAmbientHours).toBeLessThan(cool.safeAmbientHours);
  });

  it("scores district stress index between 0 and 100", () => {
    const res = computeDistrictStressIndex({
      tempC: 17.7,
      humidityPct: 84,
      windKmh: 11.9,
      cloudPct: 2,
      precip24hMm: 0,
      pressureHpa: 1019.7,
      pm25: 87.1,
      pm10: 88.5,
      usAqi: 187,
      riverDischargeM3s: 643.2,
      riverMeanM3s: 643,
    });
    expect(res.score).toBeGreaterThan(30);
    expect(res.score).toBeLessThanOrEqual(100);
  });
});
