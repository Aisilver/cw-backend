import { randomInt } from "node:crypto";

export function RandomNumber(length: number): string {
    return Array.from({ length },() => randomInt(0, 10)).join("");
}