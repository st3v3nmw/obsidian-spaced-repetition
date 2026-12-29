import type momentType from "moment";
import { moment as obsidianMoment } from "obsidian";

// Obsidian types its moment export as a namespace, which TypeScript treats as not callable
// under esModuleInterop. The runtime value is the same callable moment function.
export const moment = obsidianMoment as unknown as typeof momentType;
