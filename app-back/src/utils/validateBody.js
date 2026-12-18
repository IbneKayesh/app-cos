import { ApiError } from "./http.js";

export function validateBody(fields, body) {
  const missing = fields.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  //if (missing.length) return missing.join(", ");
  if (missing.length) {
    throw new ApiError(400, missing.join(", "));
  }
}

export function validateBodyId(body) {

  const { id } = body;

  if (!id) {
    throw new ApiError(400, "id is required");
  }

  return id;
}