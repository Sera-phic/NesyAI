import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getAllConversations } from "@/lib/services/conversation-service";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data, error } = await getAllConversations(session.id);

    if (error) {
      return NextResponse.json(
        {
          error: "Failed to fetch chat history",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}