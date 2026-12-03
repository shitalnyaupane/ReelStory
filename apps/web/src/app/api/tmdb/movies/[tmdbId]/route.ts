import { NextResponse } from "next/server";
import {
  getTmdbMovieDetails,
  TmdbGatewayFailure,
} from "@/lib/server/tmdb-gateway";

interface RouteContext {
  params: Promise<{ tmdbId: string }>;
}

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

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { tmdbId } = await params;
    if (!/^[1-9]\d{0,11}$/.test(tmdbId)) {
      throw new TmdbGatewayFailure(
        400,
        "invalid_tmdb_id",
        "Movie ID must be a positive integer.",
      );
    }
    return NextResponse.json(await getTmdbMovieDetails(Number(tmdbId)));
  } catch (error) {
    return failureResponse(error);
  }
}
