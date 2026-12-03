import { NextRequest, NextResponse } from "next/server";
import { TmdbSearchRequestSchema } from "@reelstory/validation";
import {
  searchTmdbMovies,
  TmdbGatewayFailure,
} from "@/lib/server/tmdb-gateway";

function failureResponse(error: unknown) {
  if (error instanceof TmdbGatewayFailure) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          retryAfterSeconds: error.retryAfterSeconds,
        },
      },
      {
        status: error.status,
        headers: error.retryAfterSeconds
          ? { "Retry-After": String(error.retryAfterSeconds) }
          : undefined,
      },
    );
  }
  return NextResponse.json(
    {
      error: {
        code: "server_error",
        message: "TMDB gateway could not complete the request.",
      },
    },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const parsed = TmdbSearchRequestSchema.safeParse({
    query: searchParams.get("query") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    year: searchParams.get("year") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_search",
          message: "Enter a title, valid page, and optional release year.",
        },
      },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await searchTmdbMovies(parsed.data));
  } catch (error) {
    return failureResponse(error);
  }
}
