import type { GarmentType } from "@/types";

const BASE_URL = "https://dashscope.aliyuncs.com/api/v1";
const SUBMIT_URL = `${BASE_URL}/services/aigc/image2image/image-synthesis/`;
const TASK_URL = `${BASE_URL}/tasks`;

function getApiKey(): string {
  const key = process.env.DASHSCOPE_API_KEY;
  if (!key) throw new Error("DASHSCOPE_API_KEY is not configured");
  return key;
}

export interface DashScopeSubmitResult {
  taskId: string;
  status: string;
}

export interface DashScopeTaskResult {
  taskId: string;
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "UNKNOWN";
  imageUrl?: string;
  code?: string;
  message?: string;
}

/**
 * Submit an async virtual try-on task to DashScope.
 */
export async function submitTryOnTask(
  personImageUrl: string,
  garmentImageUrl: string,
  garmentType: GarmentType,
): Promise<DashScopeSubmitResult> {
  const apiKey = getApiKey();

  const input: Record<string, string> = {
    person_image_url: personImageUrl,
  };

  // Dresses are passed as top_garment_url per DashScope API convention
  if (garmentType === "top" || garmentType === "dress") {
    input.top_garment_url = garmentImageUrl;
  } else {
    input.bottom_garment_url = garmentImageUrl;
  }

  const resp = await fetch(SUBMIT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-DashScope-Async": "enable",
    },
    body: JSON.stringify({
      model: "aitryon",
      input,
      parameters: {
        resolution: -1,
        restore_face: true,
      },
    }),
  });

  const data = await resp.json();

  if (!resp.ok || !data.output?.task_id) {
    throw new Error(
      data.message || data.output?.message || `DashScope error (${resp.status})`,
    );
  }

  return {
    taskId: data.output.task_id,
    status: data.output.task_status,
  };
}

/**
 * Query the status of an async task.
 */
export async function queryTaskStatus(
  taskId: string,
): Promise<DashScopeTaskResult> {
  const apiKey = getApiKey();

  const resp = await fetch(`${TASK_URL}/${taskId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  const data = await resp.json();
  const output = data.output ?? {};

  return {
    taskId: output.task_id ?? taskId,
    status: output.task_status ?? "UNKNOWN",
    imageUrl: output.image_url,
    code: output.code,
    message: output.message,
  };
}
