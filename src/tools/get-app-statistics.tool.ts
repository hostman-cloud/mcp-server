import { z } from "zod";
import { getAppStatisticsAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  hours: z
    .number({ description: "Period ending now, in hours (default 1, max 720)" })
    .positive()
    .max(720)
    .optional(),
  raw: z
    .boolean({
      description: "Return the full time series instead of the summary (long)",
    })
    .optional(),
};

// The API expects ISO 8601 without milliseconds or zone, e.g. 2023-05-25T14:35:38
const isoSeconds = (date: Date) => date.toISOString().slice(0, 19);

type Point = Record<string, number | string>;

// A reading counts as a spike when it is at least this many times the average.
const SPIKE_FACTOR = 3;
const MAX_SPIKES = 5;

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * One line per metric field: min / avg / max (with the time of the max), plus
 * the readings well above average, so a period fits in a few lines instead of
 * hundreds of points.
 */
const summarize = (stats: Record<string, unknown>): string => {
  const lines: string[] = [];
  for (const [metric, series] of Object.entries(stats)) {
    if (!Array.isArray(series) || series.length === 0) {
      continue;
    }
    const points = series as Point[];
    const fields = Object.keys(points[0]).filter(
      (key) => key !== "logged_at" && typeof points[0][key] === "number"
    );
    for (const field of fields) {
      const values = points.map((p) => Number(p[field]));
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      const maxIndex = values.indexOf(Math.max(...values));
      const spikes = points
        .filter((p) => avg > 0 && Number(p[field]) >= avg * SPIKE_FACTOR)
        .slice(-MAX_SPIKES)
        .map((p) => `${p.logged_at} ${round(Number(p[field]))}`);
      lines.push(
        `🔹 ${metric}.${field}: min ${round(Math.min(...values))} · avg ${round(avg)} · max ${round(values[maxIndex])} at ${points[maxIndex].logged_at} (${values.length} readings)` +
          (spikes.length
            ? `\n   spikes (≥${SPIKE_FACTOR}× avg, latest ${MAX_SPIKES}): ${spikes.join(", ")}`
            : "")
      );
    }
  }
  return lines.length ? lines.join("\n") : "💡 No statistics for this period.";
};

const handler = async ({
  app_id,
  hours = 1,
  raw = false,
}: {
  app_id: string;
  hours?: number;
  raw?: boolean;
}) =>
  runTool(`Failed to fetch statistics of application ${app_id}`, async () => {
    const to = new Date();
    const from = new Date(to.getTime() - hours * 3600 * 1000);
    const stats = (await getAppStatisticsAction(
      app_id,
      isoSeconds(from),
      isoSeconds(to)
    )) as Record<string, unknown>;
    const { response_id: _responseId, ...series } = stats;
    const body = raw ? JSON.stringify(series, null, 2) : summarize(series);
    return `📈 Application ${app_id} statistics, last ${hours}h (UTC, units as returned by the Hostman API):\n\n${body}`;
  });

export const getAppStatisticsTool = {
  name: ToolNames.GET_APP_STATISTICS,
  title: "Get application statistics",
  description:
    "Summarizes CPU, RAM, disk and network usage of an application over the last N hours: min / avg / max per metric and spikes. raw: true returns the full time series",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
